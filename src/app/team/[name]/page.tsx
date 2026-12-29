import CardArt from "@/components/card-art";
import Mail from "@/components/mail";
import { pageMetadata } from "@/lib/metadata";
import { cardMembers, findCard } from "@/lib/team";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ name: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cardMembers.map(({ card }) => ({ name: card.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const member = findCard(name);
  if (!member) return {};
  return {
    ...pageMetadata({
      title: member.name,
      description: `${member.name}, ${member.role} at Patchwork Labs.`,
      path: `/team/${member.card.slug}`,
    }),
    // A card is for the person you hand it to. Search engines get /team.
    robots: { index: false },
  };
}

export default async function StaffCard({ params }: Props) {
  const { name } = await params;
  const member = findCard(name);
  if (!member) notFound();
  const { card } = member;

  return (
    <div className="mx-auto w-full max-w-sm px-6 py-8 sm:py-12">
      <article className="patch overflow-hidden bg-paper">
        <CardArt
          slug={card.slug}
          name={member.name}
          block={card.block}
          seam={card.seam}
        >
          <h1 className="font-display text-3xl font-bold leading-tight">
            {member.name}
          </h1>
          <p className="mt-1 font-medium">{member.role}</p>
          {member.pronouns && (
            <p className="text-sm text-ink-soft">{member.pronouns}</p>
          )}
          <p className="mt-2 text-sm">
            <Mail to={member.email} />
          </p>
          {/* A plain link: the .vcf file is not a page. */}
          <a
            href={`/team/${card.slug}/contact.vcf`}
            className="stitch mt-5 flex min-h-12 items-center justify-center bg-grape px-5 font-medium text-paper transition-transform hover:-translate-y-0.5"
          >
            Save my contact
          </a>
        </CardArt>
      </article>
    </div>
  );
}
