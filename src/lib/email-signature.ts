// The "Seam" email signature: the logo joined to the details by a stitch line.
// Mail apps ignore web fonts and most CSS, so this is a table with inline
// styles, and the logo loads from the live site. The same design is in
// patchworklabsorg/infra, m365/signatures/seam.html. Change both together.
import { SLACK_URL } from "@/lib/site";

const FONT = "font-family:'Segoe UI',Helvetica,Arial,sans-serif;";
const LINK = "color:#6c3ec1;text-decoration:none;";
const WEBSITE = "https://www.patchworklabs.org";

type Signer = { name: string; pronouns?: string; role: string; email: string };

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function signatureHtml(signer: Signer): string {
  const email = escapeHtml(signer.email);
  const pronouns = signer.pronouns
    ? ` <span style="font-size:13px;font-weight:normal;color:#5d5584;">${escapeHtml(signer.pronouns)}</span>`
    : "";
  return [
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>`,
    `<td valign="middle" style="padding-right:16px;border-right:2px dashed #9b7fd4;"><img src="${WEBSITE}/logo.png" width="88" height="88" alt="Patchwork Labs" style="display:block;border:0;width:88px;min-width:88px;height:88px;"></td>`,
    `<td valign="middle" style="padding-left:16px;">`,
    `<div style="${FONT}font-size:18px;line-height:24px;font-weight:bold;color:#2a2050;">${escapeHtml(signer.name)}${pronouns}</div>`,
    `<div style="${FONT}font-size:14px;line-height:20px;color:#5d5584;">${escapeHtml(signer.role)}, <b style="color:#2a2050;">Patchwork Labs</b></div>`,
    `<div style="${FONT}font-size:13px;line-height:20px;padding-top:6px;"><a href="mailto:${email}" style="${LINK}">${email}</a><br><a href="${WEBSITE}" style="${LINK}">patchworklabs.org</a><span style="color:#9b7fd4;">&nbsp;&middot;&nbsp;</span><a href="${SLACK_URL}" style="${LINK}">Join our Slack</a></div>`,
    `<div style="${FONT}font-size:12px;line-height:18px;color:#5d5584;">A 501(c)(3) nonprofit</div>`,
    `</td></tr></table>`,
  ].join("");
}
