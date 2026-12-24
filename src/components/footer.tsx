import { Link } from "next-view-transitions";
import {
  CONTACT_EMAIL,
  DATA_PAGE_PATH,
  DONATE_EMAIL,
  DONATE_PATH,
  EIN,
  slackUrl,
} from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t-2 border-dashed border-ink-soft/40">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-6 py-10 text-sm text-ink-soft sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md space-y-2">
          <p className="font-display text-base font-bold text-ink">
            Patchwork Labs
          </p>
          <p>
            A registered 501(c)(3) nonprofit organization (EIN: {EIN}), founded
            in 2025.
          </p>
          <p>
            Questions or partnerships:{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-medium text-grape hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
          <p>
            Want to support our work? Every way to give is on our{" "}
            <Link
              href={DONATE_PATH}
              className="font-medium text-grape hover:underline"
            >
              donate page
            </Link>
            , or email Jasper directly:{" "}
            <a
              href={`mailto:${DONATE_EMAIL}`}
              className="font-medium text-grape hover:underline"
            >
              {DONATE_EMAIL}
            </a>
          </p>
        </div>
        <nav className="flex flex-col gap-2">
          <Link href="/" className="hover:text-grape hover:underline">
            Home
          </Link>
          <Link href="/ganymede" className="hover:text-grape hover:underline">
            Project Ganymede
          </Link>
          <Link href="/team" className="hover:text-grape hover:underline">
            Team
          </Link>
          <Link href={DONATE_PATH} className="hover:text-grape hover:underline">
            Donate
          </Link>
          <Link href="/conduct" className="hover:text-grape hover:underline">
            Code of conduct
          </Link>
          <Link href="/privacy" className="hover:text-grape hover:underline">
            Privacy policy
          </Link>
          <Link
            href={DATA_PAGE_PATH}
            className="hover:text-grape hover:underline"
          >
            What we do with your data
          </Link>
          <Link href="/imprint" className="hover:text-grape hover:underline">
            Imprint
          </Link>
          <a href={slackUrl("footer")} className="hover:text-grape hover:underline">
            Slack community
          </a>
        </nav>
      </div>
    </footer>
  );
}
