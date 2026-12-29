import { SITE_URL } from "@/lib/site";
import { cardMembers, findCard } from "@/lib/team";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return cardMembers.map(({ card }) => ({ name: card.slug }));
}

// The contact file behind "Save my contact". A real URL, not a blob made in
// the browser: a phone opens its own "add contact" screen for it.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const member = findCard(name);
  if (!member) return new Response("Not found", { status: 404 });

  const { card, email, role } = member;
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${card.lastName};${card.firstName};;;`,
    `FN:${member.name}`,
    "ORG:Patchwork Labs",
    `TITLE:${role}`,
    `EMAIL;TYPE=WORK:${email}`,
    `URL:${SITE_URL}/team/${card.slug}`,
    "END:VCARD",
    "",
  ].join("\r\n");

  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `inline; filename="${card.slug}-${card.lastName.toLowerCase()}.vcf"`,
    },
  });
}
