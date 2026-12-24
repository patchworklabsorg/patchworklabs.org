import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "next-view-transitions";
import { slackUrl } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6">
      {/* Hero */}
      <section className="flex flex-col-reverse items-start gap-10 py-16 sm:flex-row sm:items-center sm:py-24">
        <div>
          <p className="font-display text-lg text-grape">
            machine learning · scam detection · robotics · security ·{" "}
            <em>insert your project here</em>
          </p>
          <h1 className="font-display mt-4 text-4xl font-bold leading-tight sm:text-6xl">
            A community of makers, stitched together from around the world.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-ink-soft">
            We believe innovation isn&rsquo;t a function of age, institution,
            or pedigree. It&rsquo;s a function of curiosity and tenacity.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href={slackUrl("home-hero")}
              className="stitch bg-grape px-5 py-2.5 font-medium text-paper transition-transform hover:-translate-y-0.5"
            >
              Join the Slack →
            </a>
            <Link
              href="/ganymede"
              className="stitch px-5 py-2.5 font-medium text-ink transition-transform hover:-translate-y-0.5"
            >
              Explore Project Ganymede
            </Link>
          </div>
        </div>
        <Image
          src="/logo.png"
          alt="Patchwork Labs logo: a quilted speech bubble with a needle and thread"
          width={220}
          height={220}
          className="patch patch-tilt-r shrink-0 rounded-2xl"
          priority
        />
      </section>

      {/* Mission */}
      <section className="py-8">
        <h2 className="font-display text-3xl font-bold">Our mission</h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Patchwork Labs was founded in 2025 by Jasper Mayone to make making
          accessible and break down the barriers that keep you from finishing
          your next project. Be that grants for hardware, access to compute,
          or an amazing community of people, we&rsquo;ve got you :)
        </p>
      </section>

      {/* Projects underway */}
      <section className="py-8">
        <h2 className="font-display text-3xl font-bold">Projects underway</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-[3fr_2fr]">
          <div className="patch bg-grape-soft p-6 patch-tilt-l sm:p-8">
            <p className="font-display text-sm font-bold uppercase tracking-wide text-orchid">
              First major initiative
            </p>
            <h3 className="font-display mt-2 text-2xl font-bold">
              Project Ganymede
            </h3>
            <p className="mt-3 max-w-2xl text-ink-soft">
              A program giving students and independent researchers access to
              compute, unblocking projects that would have otherwise been
              infeasible.
            </p>
            <Link
              href="/ganymede"
              className="mt-5 inline-block font-medium text-grape hover:underline"
            >
              More on Project Ganymede →
            </Link>
          </div>
          <div className="patch bg-teal-soft p-6 patch-tilt-r">
            <h3 className="font-display text-xl font-bold">Member projects</h3>
            <p className="mt-3 text-ink-soft">
              Beyond Ganymede, members are pursuing their own independent
              projects across robotics, security, and beyond, with more
              community-driven initiatives on the way.
            </p>
          </div>
        </div>
      </section>

      {/* Community */}
      <section className="py-8 pb-16">
        <h2 className="font-display text-3xl font-bold">Community</h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          We&rsquo;re a growing group of makers, currently 56 members strong on
          Slack, trading ideas, troubleshooting, and pushing each other&rsquo;s
          projects forward. If you&rsquo;re building something, this is a good
          place to not build it alone.
        </p>
        <a
          href={slackUrl("home-community")}
          className="stitch mt-6 inline-block bg-teal px-5 py-2.5 font-medium text-paper transition-transform hover:-translate-y-0.5"
        >
          Join our Slack →
        </a>
        <p className="mt-3 text-sm text-ink-soft">
          Make a Patchwork Labs account, accept the Slack invite, and accept
          our{" "}
          <Link
            href="/conduct"
            className="font-medium text-grape hover:underline"
          >
            code of conduct
          </Link>
          . That&rsquo;s it.
        </p>
      </section>

    </div>
  );
}
