import { pageMetadata } from "@/lib/metadata";
import { team } from "@/lib/team";
import Image from "next/image";

export const metadata = pageMetadata({
  title: "Team",
  description:
    "The people behind Patchwork Labs: makers, organizers, and volunteers building a home for the next generation of makers.",
  path: "/team",
});

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

export default function Team() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6">
      <section className="py-12 sm:py-14">
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
          The team
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          Patchwork Labs is run by makers, for makers. A small volunteer team
          stitches the whole thing together.
        </p>
      </section>

      <section className="grid gap-6 pb-20 sm:grid-cols-2">
        {team.map((member, i) => (
          <article
            key={member.name}
            className={`patch p-6 ${member.patchColor} ${
              i % 2 === 0 ? "patch-tilt-l" : "patch-tilt-r"
            }`}
          >
            <div className="flex items-center gap-4">
              {member.photo ? (
                <Image
                  src={member.photo}
                  alt={`Photo of ${member.name}`}
                  width={160}
                  height={160}
                  className="stitch h-20 w-20 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <div className="stitch flex h-20 w-20 shrink-0 items-center justify-center bg-paper font-display text-2xl font-bold text-grape">
                  {initials(member.name)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-bold">
                  {member.name}
                  {member.pronouns && (
                    <span className="ml-2 text-sm font-normal text-ink-soft">
                      {member.pronouns}
                    </span>
                  )}
                </h2>
                <p className="text-sm font-medium text-ink-soft">
                  {member.role}
                </p>
              </div>
              {member.email && (
                <a
                  href={`mailto:${member.email}`}
                  aria-label={`Email ${member.name}`}
                  title={member.email}
                  className="stitch flex h-9 w-9 shrink-0 items-center justify-center self-start text-ink-soft transition-colors hover:text-grape"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                    <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="m2.25 4 5.75 4.5L13.75 4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              )}
            </div>
            <div className="mt-4 space-y-3 text-sm text-ink-soft">
              {member.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
