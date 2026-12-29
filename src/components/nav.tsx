"use client";

import Image from "next/image";
import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";
import { useState } from "react";
import ThemeToggle from "@/components/theme-toggle";
import { DONATE_PATH, slackUrl } from "@/lib/site";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // A staff card (/team/<name>) stands alone, like the paper card it replaces.
  const pathname = usePathname();
  if (pathname.startsWith("/team/")) return null;

  return (
    <header className="mx-auto w-full max-w-4xl px-6 py-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          onClick={close}
          className="font-display flex shrink-0 items-center gap-2.5 text-xl font-bold tracking-tight hover:text-grape"
        >
          <Image
            src="/logo.png"
            alt=""
            width={36}
            height={36}
            className="rounded-lg"
            priority
          />
          Patchwork&nbsp;Labs
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          <Link href="/ganymede" className="hover:text-grape hover:underline">
            Project Ganymede
          </Link>
          <Link href="/team" className="hover:text-grape hover:underline">
            Team
          </Link>
          <Link href={DONATE_PATH} className="hover:text-grape hover:underline">
            Donate
          </Link>
          <a
            href={slackUrl("nav")}
            className="stitch bg-grape-soft px-3 py-1.5 text-ink transition-colors hover:bg-grape hover:text-paper"
          >
            Join the Slack
          </a>
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="stitch bg-grape-soft px-3 py-1.5 text-sm font-medium"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <nav className="patch mt-4 flex flex-col gap-4 bg-paper p-5 text-sm font-medium md:hidden">
          <Link
            href="/ganymede"
            onClick={close}
            className="hover:text-grape hover:underline"
          >
            Project Ganymede
          </Link>
          <Link
            href="/team"
            onClick={close}
            className="hover:text-grape hover:underline"
          >
            Team
          </Link>
          <Link
            href={DONATE_PATH}
            onClick={close}
            className="hover:text-grape hover:underline"
          >
            Donate
          </Link>
          <a
            href={slackUrl("nav-mobile")}
            onClick={close}
            className="stitch bg-grape-soft px-3 py-1.5 text-center text-ink transition-colors hover:bg-grape hover:text-paper"
          >
            Join the Slack
          </a>
        </nav>
      )}
    </header>
  );
}
