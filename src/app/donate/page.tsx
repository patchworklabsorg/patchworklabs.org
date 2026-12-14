import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import {
  DONATE_CARD_URL,
  DONATE_EMAIL,
  DONOR_CONTACTS,
  EIN,
  GANYMEDE_EMAIL,
  LEGAL_NAME,
  MAILING_ADDRESS,
  SITE_URL,
} from "@/lib/site";

const description =
  `How to give to Patchwork Labs, a 501(c)(3) nonprofit: ${DONATE_CARD_URL ? "card, " : ""}bank transfer, check, donor-advised fund, employer match, stock, bequest or hardware. Every method, with our EIN and mailing address.`;

// Page-level openGraph/twitter replace the layout's objects wholesale, so the
// shared image and site fields are repeated here.
export const metadata: Metadata = {
  title: "Donate",
  description,
  alternates: { canonical: "/donate" },
  openGraph: {
    title: "Donate | Patchwork Labs",
    description,
    url: `${SITE_URL}/donate`,
    siteName: "Patchwork Labs",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Patchwork Labs: a community of makers, stitched together from around the world.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Donate | Patchwork Labs",
    description,
    images: ["/og.png"],
  },
};

const linkClass = "font-medium text-grape hover:underline";

function Mail({ to, subject }: { to: string; subject?: string }) {
  const href = subject
    ? `mailto:${to}?subject=${encodeURIComponent(subject)}`
    : `mailto:${to}`;
  return (
    <a href={href} className={linkClass}>
      {to}
    </a>
  );
}

const uses = [
  {
    name: "Compute",
    body: "GPU time for Project Ganymede projects. Our first project asked for about $20 of GPU time, so a small gift goes a long way.",
    className: "bg-sky-soft patch-tilt-l",
  },
  {
    name: "Hardware",
    body: "Parts and grants so members can finish what they are building.",
    className: "bg-teal-soft",
  },
  {
    name: "Running the place",
    body: "The accounts, servers and safety checks that keep members and their data safe.",
    className: "bg-violet-soft patch-tilt-r",
  },
];

type Method = {
  id: string;
  name: string;
  body: React.ReactNode;
};

const cardMethod: Method[] = DONATE_CARD_URL
  ? [
      {
        id: "card",
        name: "Card, Apple Pay or Google Pay",
        body: (
          <>
            <p>
              Give any amount on our{" "}
              <a href={DONATE_CARD_URL} className={linkClass}>
                secure Stripe page
              </a>
              . We email you a receipt and a letter for your tax records right
              away. Stripe keeps a small
              fee from each card gift, so for large gifts a bank transfer or a
              check gets more of your money to us.
            </p>
          </>
        ),
      },
    ]
  : [];

const methods: Method[] = [
  ...cardMethod,
  {
    id: "bank-transfer",
    name: "Bank transfer (ACH or wire)",
    body: (
      <>
        <p>
          This is the easiest way for us to receive a gift. Email{" "}
          <Mail to={DONATE_EMAIL} subject="Bank transfer" /> and we will send
          you our bank details. We never post them on the web, and we never
          change them by email. Before your first transfer, confirm them on a
          call with {DONOR_CONTACTS.map((p) => p.name).join(" or ")}. Reach us
          only through the contact details on this page, never through a phone
          number or link in an email. If an email tells you our details have
          changed, don&rsquo;t send money.
        </p>
      </>
    ),
  },
  {
    id: "check",
    name: "Check",
    body: (
      <>
        <p>
          Make the check payable to <strong>{LEGAL_NAME}</strong> and mail it to
          the address in the{" "}
          <a href="#details" className={linkClass}>
            details for your records
          </a>
          . To give to one program only, write its name in the memo line, for
          example &ldquo;Ganymede&rdquo;.
        </p>
      </>
    ),
  },
  {
    id: "daf",
    name: "Donor-advised fund (DAF)",
    body: (
      <>
        <p>
          Recommend a grant to <strong>{LEGAL_NAME}</strong>, EIN{" "}
          <strong>{EIN}</strong>, from your fund&rsquo;s site. Most funds find
          us by the EIN. If your fund needs a contact person, use Jasper Mayone
          at <Mail to={DONATE_EMAIL} />.
        </p>
      </>
    ),
  },
  {
    id: "employer-match",
    name: "Employer matching",
    body: (
      <>
        <p>
          Many employers match personal gifts of money, such as a check or a
          bank transfer, to 501(c)(3) organizations. Give, then ask your
          employer to match it with our EIN, {EIN}. Some employers first need us
          to be listed on their giving platform. If they need a form or a
          listing from us, email{" "}
          <Mail to={DONATE_EMAIL} subject="Employer match" />.
        </p>
      </>
    ),
  },
  {
    id: "stock",
    name: "Stock and other securities",
    body: (
      <>
        <p>
          Email <Mail to={DONATE_EMAIL} subject="Gift of stock" /> before you
          start the transfer. We will set up how to receive it and confirm the
          details with your broker.
        </p>
      </>
    ),
  },
  {
    id: "legacy",
    name: "Wills, trusts and retirement accounts",
    body: (
      <>
        <p>
          You can name Patchwork Labs as a beneficiary of a will, a trust, an
          IRA or another retirement account. Use our legal name,{" "}
          <strong>{LEGAL_NAME}</strong>, our EIN, {EIN}, and our mailing
          address. We would love to know about it so we can thank you, but you
          don&rsquo;t have to tell us.
        </p>
      </>
    ),
  },
  {
    id: "hardware",
    name: "Hardware and equipment",
    body: (
      <>
        <p>
          Project Ganymede takes GPUs, servers, networking gear and storage,
          including retired clusters and engineering samples. Email{" "}
          <Mail to={GANYMEDE_EMAIL} subject="Hardware donation" /> with what you
          have. See{" "}
          <Link href="/ganymede" className={linkClass}>
            Project Ganymede
          </Link>{" "}
          for what the hardware is for.
        </p>
      </>
    ),
  },
];

export default function Donate() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6">
      {/* Hero */}
      <section className="py-12 sm:py-14">
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
          Support Patchwork Labs
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          Patchwork Labs gives students and makers the compute, hardware and
          community they need to finish what they start. We are a registered
          501(c)(3) nonprofit, so your gift is tax-deductible to the extent the
          law allows. Every way to give is on this page.
        </p>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Want to talk first? Jump to{" "}
          <a href="#talk" className={linkClass}>
            talk to a person
          </a>
          .
        </p>
        {DONATE_CARD_URL && (
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href={DONATE_CARD_URL}
              className="stitch bg-grape px-5 py-2.5 font-medium text-paper transition-transform hover:-translate-y-0.5"
            >
              Give by card →
            </a>
            <a
              href="#ways-to-give"
              className="stitch px-5 py-2.5 font-medium text-ink transition-transform hover:-translate-y-0.5"
            >
              Other ways to give
            </a>
          </div>
        )}
      </section>

      {/* What a gift does */}
      <section className="py-8">
        <h2 className="font-display text-3xl font-bold">What your gift does</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {uses.map((use) => (
            <div key={use.name} className={`patch p-6 ${use.className}`}>
              <h3 className="font-display text-xl font-bold">{use.name}</h3>
              <p className="mt-3 text-ink-soft">{use.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-lg text-ink-soft">
          You can give to Patchwork Labs as a whole, or to one program, like
          Project Ganymede. We use a gift marked for a program for that program.
          If the program ends or has all the money it needs, we will ask you
          before we use your gift for anything else.
        </p>
      </section>

      {/* Ways to give */}
      <section id="ways-to-give" className="scroll-mt-8 py-8">
        <h2 className="font-display text-3xl font-bold">Ways to give</h2>
        <nav
          aria-label="Ways to give"
          className="mt-6 flex max-w-2xl flex-wrap gap-2 text-sm"
        >
          {methods.map((method) => (
            <a
              key={method.id}
              href={`#${method.id}`}
              className="stitch bg-grape-soft px-3 py-1.5 transition-colors hover:bg-grape hover:text-paper"
            >
              {method.name}
            </a>
          ))}
        </nav>
        <div className="mt-8 max-w-2xl space-y-10">
          {methods.map((method) => (
            <div key={method.id} id={method.id} className="scroll-mt-8">
              <h3 className="font-display text-2xl font-bold">{method.name}</h3>
              <div className="mt-3 space-y-3 text-lg text-ink-soft">
                {method.body}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Details for your records */}
      <section id="details" className="scroll-mt-8 py-8">
        <h2 className="font-display text-3xl font-bold">
          Details for your records
        </h2>
        <div className="patch mt-8 max-w-2xl bg-grape-soft p-6 sm:p-8">
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-[auto_1fr]">
            <dt className="font-medium">Legal name</dt>
            <dd className="text-ink-soft">{LEGAL_NAME}</dd>
            <dt className="font-medium">EIN</dt>
            <dd className="text-ink-soft">{EIN}</dd>
            <dt className="font-medium">Tax status</dt>
            <dd className="text-ink-soft">
              501(c)(3) public charity. Gifts are tax-deductible to the extent
              the law allows.
            </dd>
            <dt className="font-medium">Mailing address</dt>
            <dd className="text-ink-soft">
              {MAILING_ADDRESS.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </dd>
            <dt className="font-medium">Contact</dt>
            <dd className="text-ink-soft">
              <Mail to={DONATE_EMAIL} />
            </dd>
          </dl>
        </div>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          We send a written acknowledgment for gifts you give to us directly,
          for your tax records. If you give through a donor-advised fund or an
          employer, they send the receipt. For hardware and other goods, we
          describe what you gave, and you set its value.
        </p>
      </section>

      {/* Talk to a person */}
      <section id="talk" className="scroll-mt-8 py-8 pb-16">
        <h2 className="font-display text-3xl font-bold">Talk to a person</h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Questions about a gift, or about where the money goes? Email either of
          us and we&rsquo;ll set up a call.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {DONOR_CONTACTS.map((person, i) => (
            <div
              key={person.email}
              className={`patch p-6 ${
                i % 2 === 0
                  ? "bg-orchid-soft patch-tilt-l"
                  : "bg-sky-soft patch-tilt-r"
              }`}
            >
              <h3 className="font-display text-xl font-bold">{person.name}</h3>
              <p className="text-sm font-medium text-ink-soft">{person.role}</p>
              <p className="mt-3">
                <Mail to={person.email} subject="Supporting Patchwork Labs" />
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
