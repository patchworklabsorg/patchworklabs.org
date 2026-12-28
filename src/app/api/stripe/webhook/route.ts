import {
  buildGiftLetter,
  cleanText,
  formatAmount,
  letterFilename,
  UnprintableText,
  type Gift,
} from "@/lib/donation-letter/letter";
import { signatureHtml } from "@/lib/email-signature";
import {
  DONATE_EMAIL,
  DONATION_PAYMENT_LINK_ID,
  DONOR_CONTACTS,
  EIN,
  GIFT_LETTER_ARCHIVE_EMAIL,
  LEGAL_NAME,
  SLACK_URL,
} from "@/lib/site";
import { verifyStripeSignature } from "@/lib/stripe-webhook";

// Stripe calls this after each Checkout payment. For a gift made through the
// donate Payment Link it emails the donor a PDF acknowledgment letter and tags
// the PaymentIntent metadata, so every gift is marked type=donation.
//
// The PaymentIntent metadata is the record of the letter:
//   letter_claimed_at  set just before the send
//   letter_sent_at     set after Resend accepted the email
//   letter_needed      set with a reason when someone must send the letter by
//                      hand (search for it in the Stripe dashboard)
//
// Environment (set in Vercel, never in the repo):
//   STRIPE_WEBHOOK_SECRET  signing secret of the Stripe webhook endpoint (whsec_...)
//   STRIPE_SECRET_KEY      restricted key: PaymentIntents read and write
//   RESEND_API_KEY         Resend key that can send from DONATION_LETTER_FROM's domain
//   DONATION_LETTER_FROM   optional, default "Patchwork Labs <donations@patchworklabs.org>"
//   DONATION_LETTER_SIGNATURE_PNG  optional, base64 PNG of the signature on the letter
//
// Stripe events to send: checkout.session.completed and
// checkout.session.async_payment_succeeded.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CheckoutSession = {
  id: string;
  payment_status: string;
  payment_intent: string | null;
  payment_link: string | null;
  metadata: Record<string, string> | null;
  amount_total: number | null;
  currency: string | null;
  // Set when Adaptive Pricing showed the donor another currency. The source
  // fields are the amount we settle in, which the letter must state.
  currency_conversion?: {
    amount_total: number;
    source_currency: string;
  } | null;
  customer_details: {
    email: string | null;
    name: string | null;
    individual_name?: string | null;
    address: {
      line1: string | null;
      line2: string | null;
      city: string | null;
      state: string | null;
      postal_code: string | null;
      country: string | null;
    } | null;
  } | null;
};

type PaymentIntent = {
  id: string;
  metadata: Record<string, string>;
};

const HANDLED = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

// Resend keeps an idempotency key for 24 hours. A claim older than this, with
// no letter_sent_at, may be a letter that went out: a person checks it.
const CLAIM_LIMIT_MS = 23 * 60 * 60 * 1000;

// Stripe PaymentIntent ids. The id from the event goes into an API URL, so
// anything else is refused, even though the event body is signed.
const INTENT_ID = /^pi_[A-Za-z0-9]{8,64}$/;

class PermanentFailure extends Error {}

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

async function stripe<T>(path: string, form?: URLSearchParams): Promise<T> {
  const response = await fetch(`https://api.stripe.com${path}`, {
    method: form ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${env("STRIPE_SECRET_KEY")}`,
      ...(form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: form,
  });
  if (!response.ok) {
    throw new Error(`Stripe ${path} answered ${response.status}`);
  }
  return response.json() as Promise<T>;
}

async function tagIntent(id: string, fields: Record<string, string>) {
  const form = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) {
    form.set(`metadata[${key}]`, value);
  }
  // After a sent letter this write must land, so try it a few times here
  // instead of failing the event and depending on a later retry.
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await stripe(`/v1/payment_intents/${encodeURIComponent(id)}`, form);
      return;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }
  throw lastError;
}

function isDonation(session: CheckoutSession): boolean {
  return (
    session.metadata?.type === "donation" ||
    session.payment_link === DONATION_PAYMENT_LINK_ID
  );
}

function addressLines(
  address: NonNullable<CheckoutSession["customer_details"]>["address"],
): string[] {
  if (!address) return [];
  const cityLine = [
    address.city,
    [address.state, address.postal_code].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");
  return [
    address.line1,
    address.line2,
    cityLine,
    address.country && address.country !== "US" ? address.country : null,
  ]
    .map((line) => cleanText(line ?? "", 120))
    .filter(Boolean);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Returns "sent" when Resend accepted the email now or on an earlier delivery
// of this event (same idempotency key).
async function sendLetter(email: string, gift: Gift, pdf: Uint8Array) {
  const amount = formatAmount(gift.amountCents, gift.currency);
  const paragraphs = [
    `Hi ${gift.donorName},`,
    `Thank you so much for your gift of ${amount} to ${LEGAL_NAME}! It really means a lot to us.`,
    `Your gift goes straight to the people building things here. It pays for compute for Project Ganymede, so students and independent researchers can run projects they could not afford to run on their own. Our first Ganymede project needed about $20 of compute, so even a small gift can get someone unstuck. It also funds hardware grants, so members can finish what they started.`,
    `Your letter for your tax records is attached. ${LEGAL_NAME} is a 501(c)(3) nonprofit, EIN ${EIN}, and no goods or services were provided in exchange for your gift.`,
    `If you want to see what you're supporting, come say hi in our Slack at ${SLACK_URL}. And if you have a question about your gift, just reply to this email. It comes straight to me.`,
    `Thanks again,`,
  ];
  const [signer] = DONOR_CONTACTS;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    // A hung request becomes a normal retry instead of a killed function.
    signal: AbortSignal.timeout(15_000),
    headers: {
      Authorization: `Bearer ${env("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
      // Resend sends one email per key for 24 hours.
      "Idempotency-Key": `donation-letter/${gift.reference}`,
    },
    body: JSON.stringify({
      from:
        process.env.DONATION_LETTER_FROM ??
        "Patchwork Labs <donations@patchworklabs.org>",
      to: [email],
      // The archive group keeps a copy of each letter. Blind, so the donor
      // does not see the address.
      bcc: [GIFT_LETTER_ARCHIVE_EMAIL],
      reply_to: DONATE_EMAIL,
      subject: `Thank you for your gift to ${LEGAL_NAME}`,
      text: `${paragraphs.join("\n\n")}\n${signer.name}\n${signer.role}, ${LEGAL_NAME}`,
      html:
        paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("") +
        signatureHtml(signer),
      attachments: [
        {
          filename: letterFilename(gift),
          content: Buffer.from(pdf).toString("base64"),
        },
      ],
    }),
  });
  if (response.ok) return;

  // The same event builds the same PDF, so a retry of a letter Resend already
  // accepted gets the cached 200 above.
  const detail = await response.text();
  let name = "";
  try {
    name = String((JSON.parse(detail) as { name?: unknown }).name ?? "");
  } catch {
    // Not JSON: keep the status code only.
  }
  if (response.status === 409 && name === "invalid_idempotent_request") {
    // The request changed between attempts (a deploy or an env change), so we
    // cannot tell whether the first attempt sent the email.
    throw new PermanentFailure("request changed between attempts: check Resend");
  }
  // 401 and 403 are a key or domain fault that a config fix repairs, and 409
  // concurrent_idempotent_requests means another delivery is sending now:
  // fail, so Stripe retries later.
  if ([401, 403, 408, 409, 429].includes(response.status) || response.status >= 500) {
    throw new Error(`Resend answered ${response.status}: ${detail}`);
  }
  // Any other 4xx is about this letter and fails the same way on every retry.
  throw new PermanentFailure(`Resend answered ${response.status}: ${detail}`);
}

export async function POST(request: Request) {
  const payload = await request.text();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("stripe webhook: STRIPE_WEBHOOK_SECRET is not set");
    return new Response("not configured", { status: 500 });
  }
  if (
    !verifyStripeSignature(payload, request.headers.get("stripe-signature"), secret)
  ) {
    return new Response("bad signature", { status: 400 });
  }

  const event = JSON.parse(payload) as {
    type: string;
    // When the payment succeeded, which is the date the letter must state.
    created: number;
    data: { object: CheckoutSession };
  };
  if (!HANDLED.has(event.type)) return Response.json({ ignored: event.type });

  const session = event.data.object;
  // A delayed payment method finishes later with async_payment_succeeded.
  if (session.payment_status !== "paid") return Response.json({ pending: true });
  if (!isDonation(session)) {
    console.info(`stripe webhook: ${session.id} is not a donation, skipped`);
    return Response.json({ ignored: "not a donation" });
  }
  const intentId = session.payment_intent;
  if (!intentId || !INTENT_ID.test(intentId)) {
    console.error(`stripe webhook: donation ${session.id} has no valid PaymentIntent id`);
    return Response.json({ ignored: "no payment intent" });
  }

  try {
    const intent = await stripe<PaymentIntent>(
      `/v1/payment_intents/${encodeURIComponent(intentId)}`,
    );
    const meta = intent.metadata;
    if (meta.letter_sent_at || meta.letter_needed) {
      return Response.json({ letter: "already handled" });
    }

    const base = { type: "donation", checkout_session: session.id };

    const claimedAt = meta.letter_claimed_at ? Date.parse(meta.letter_claimed_at) : NaN;
    if (Number.isFinite(claimedAt) && Date.now() - claimedAt > CLAIM_LIMIT_MS) {
      // An old claim and no letter_sent_at: the email may have gone out, and
      // Resend no longer remembers it. Do not risk a second letter.
      await tagIntent(intentId, {
        ...base,
        letter_needed: "claimed over a day ago and not confirmed: check Resend",
      });
      return Response.json({ letter: "needs a person" });
    }

    const details = session.customer_details;
    const conversion = session.currency_conversion;
    const amountCents = conversion
      ? conversion.amount_total
      : (session.amount_total ?? 0);
    const currency = (
      conversion ? conversion.source_currency : session.currency
    )?.toLowerCase() ?? "";

    let reason: string | null = null;
    if (!details?.email) reason = "no donor email";
    else if (currency !== "usd") reason = `currency ${currency || "unknown"}`;
    else if (amountCents <= 0) reason = "amount is zero";
    if (reason) {
      await tagIntent(intentId, { ...base, letter_needed: reason });
      return Response.json({ letter: "needs a person", reason });
    }

    const gift: Gift = {
      donorName:
        cleanText(details?.individual_name ?? "", 100) ||
        cleanText(details?.name ?? "", 100) ||
        "Friend of Patchwork Labs",
      addressLines: addressLines(details?.address ?? null),
      amountCents,
      currency,
      receivedAt: new Date(event.created * 1000),
      reference: intent.id,
    };

    // Build first, so the claim covers only the send itself.
    let pdf: Uint8Array;
    try {
      pdf = await buildGiftLetter(gift);
    } catch (error) {
      if (!(error instanceof UnprintableText)) throw error;
      const letterNeeded = meta.letter_claimed_at
        ? `${error.message}; an earlier try may have sent a letter: check Resend`
        : error.message;
      await tagIntent(intentId, { ...base, letter_needed: letterNeeded });
      return Response.json({ letter: "needs a person", reason: letterNeeded });
    }
    env("RESEND_API_KEY");
    if (!meta.letter_claimed_at) {
      await tagIntent(intentId, { ...base, letter_claimed_at: new Date().toISOString() });
    }

    try {
      await sendLetter(details!.email!, gift, pdf);
    } catch (error) {
      if (error instanceof PermanentFailure) {
        console.error("stripe webhook: gift letter cannot be sent", error);
        await tagIntent(intentId, {
          ...base,
          letter_needed: error.message.slice(0, 450),
        });
        return Response.json({ letter: "needs a person" });
      }
      throw error;
    }

    await tagIntent(intentId, { ...base, letter_sent_at: new Date().toISOString() });
    return Response.json({ letter: "sent" });
  } catch (error) {
    // A 500 makes Stripe retry the event with backoff for up to three days.
    console.error("stripe webhook: gift letter failed", error);
    return new Response("letter failed", { status: 500 });
  }
}
