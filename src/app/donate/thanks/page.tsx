import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import { DONATE_EMAIL, DONATE_PATH, EIN, LEGAL_NAME } from "@/lib/site";

// Stripe sends donors here after a card gift. It is not useful on its own, so
// search engines skip it and the sitemap leaves it out.
export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false, follow: false },
};

export default function DonateThanks() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6">
      <section className="py-16 sm:py-24">
        <p className="font-display text-lg font-bold text-grape">
          Gift received
        </p>
        <h1 className="font-display mt-4 text-4xl font-bold leading-tight sm:text-5xl">
          Thank you for supporting Patchwork Labs.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          Your gift helps makers get the compute, hardware and help they need to
          finish what they start. Stripe emails you a receipt, and we email
          you a letter for your tax records within a few minutes. {LEGAL_NAME} is a 501(c)(3) nonprofit, EIN{" "}
          {EIN}.
        </p>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          No letter after an hour, or a question about your gift? Email{" "}
          <a
            href={`mailto:${DONATE_EMAIL}?subject=${encodeURIComponent("My card gift")}`}
            className="font-medium text-grape hover:underline"
          >
            {DONATE_EMAIL}
          </a>
          .
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/"
            className="stitch bg-grape px-5 py-2.5 font-medium text-paper transition-transform hover:-translate-y-0.5"
          >
            Back to the home page
          </Link>
          <Link
            href={DONATE_PATH}
            className="stitch px-5 py-2.5 font-medium text-ink transition-transform hover:-translate-y-0.5"
          >
            Other ways to give
          </Link>
        </div>
      </section>
    </div>
  );
}
