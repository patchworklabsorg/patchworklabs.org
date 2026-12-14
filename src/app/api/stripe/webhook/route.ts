import {
  buildGiftLetter,
  formatAmount,
  letterFilename,
  type Gift,
} from "@/lib/donation-letter/letter";
import { DONATE_EMAIL, DONATION_PAYMENT_LINK_ID, LEGAL_NAME, EIN } from "@/lib/site";
import { verifyStripeSignature } from "@/lib/stripe-webhook";

// Stripe calls this after each Checkout payment. For a gift made through the
// donate Payment Link it emails the donor a PDF acknowledgment letter, then
// marks the PaymentIntent with metadata (type=donation, letter_sent_at) so a
// retried event never sends a second letter.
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
  created: number;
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
  ].filter((line): line is string => Boolean(line));
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendLetter(email: string, gift: Gift, pdf: Uint8Array) {
  const amount = formatAmount(gift.amountCents, gift.currency);
  const paragraphs = [
    `Hi ${gift.donorName},`,
    `Thank you for your gift of ${amount} to ${LEGAL_NAME}. Your letter for your tax records is attached.`,
    `${LEGAL_NAME} is a 501(c)(3) nonprofit, EIN ${EIN}. No goods or services were provided in exchange for your gift.`,
    `If you have a question about your gift, reply to this email.`,
    `Jasper Mayone\n${LEGAL_NAME}`,
  ];

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
      // Resend drops a second send with the same key for 24 hours.
      "Idempotency-Key": `donation-letter/${gift.reference}`,
    },
    body: JSON.stringify({
      from:
        process.env.DONATION_LETTER_FROM ??
        "Patchwork Labs <donations@patchworklabs.org>",
      to: [email],
      reply_to: DONATE_EMAIL,
      subject: `Thank you for your gift to ${LEGAL_NAME}`,
      text: paragraphs.join("\n\n"),
      html: paragraphs
        .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
        .join(""),
      attachments: [
        {
          filename: letterFilename(gift),
          content: Buffer.from(pdf).toString("base64"),
        },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
  }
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
    data: { object: CheckoutSession };
  };
  if (!HANDLED.has(event.type)) return Response.json({ ignored: event.type });

  const session = event.data.object;
  // A delayed payment method finishes later with async_payment_succeeded.
  if (session.payment_status !== "paid") return Response.json({ pending: true });
  if (!isDonation(session) || !session.payment_intent) {
    return Response.json({ ignored: "not a donation" });
  }

  try {
    const intent = await stripe<PaymentIntent>(
      `/v1/payment_intents/${session.payment_intent}`,
    );
    if (intent.metadata.letter_sent_at) {
      return Response.json({ letter: "already sent" });
    }

    const details = session.customer_details;
    const metadata = new URLSearchParams({
      "metadata[type]": "donation",
      "metadata[checkout_session]": session.id,
    });

    if (details?.email && session.amount_total !== null) {
      const gift: Gift = {
        donorName:
          details.individual_name?.trim() || details.name?.trim() || "Friend of Patchwork Labs",
        addressLines: addressLines(details.address),
        amountCents: session.amount_total,
        currency: session.currency ?? "usd",
        receivedAt: new Date(session.created * 1000),
        reference: intent.id,
      };
      await sendLetter(details.email, gift, await buildGiftLetter(gift));
      metadata.set("metadata[letter_sent_at]", new Date().toISOString());
    } else {
      // No email to send to: tag the gift so someone can send the letter by hand.
      metadata.set("metadata[letter_needed]", "no donor email");
    }

    await stripe(`/v1/payment_intents/${intent.id}`, metadata);
    return Response.json({ letter: metadata.has("metadata[letter_sent_at]") });
  } catch (error) {
    // A 500 makes Stripe retry the event with backoff for up to three days.
    console.error("stripe webhook: gift letter failed", error);
    return new Response("letter failed", { status: 500 });
  }
}
