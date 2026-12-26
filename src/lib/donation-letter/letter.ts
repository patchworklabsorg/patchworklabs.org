import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import {
  DONATE_EMAIL,
  DONOR_CONTACTS,
  EIN,
  LEGAL_NAME,
  MAILING_ADDRESS,
  SITE_URL,
} from "@/lib/site";

// The written acknowledgment we send for each card gift. The IRS asks for the
// organization's name, the amount, the date and a statement that no goods or
// services were given in return (IRS Publication 1771). The layout follows the
// Patchwork Labs letterhead.

export type Gift = {
  donorName: string;
  addressLines: string[];
  amountCents: number;
  currency: string;
  receivedAt: Date;
  // The Stripe PaymentIntent id, so we can find the payment again.
  reference: string;
};

// next.config.ts traces this folder into the webhook function.
const ASSETS = path.join(process.cwd(), "src/lib/donation-letter/assets");

const COLORS = {
  ink: rgb(0x2a / 255, 0x20 / 255, 0x50 / 255),
  inkSoft: rgb(0x5d / 255, 0x55 / 255, 0x84 / 255),
  grape: rgb(0x6c / 255, 0x3e / 255, 0xc1 / 255),
  night: rgb(0x2b / 255, 0x07 / 255, 0x54 / 255),
  sky: rgb(0x2f / 255, 0x7c / 255, 0xd6 / 255),
  teal: rgb(0x2a / 255, 0xa1 / 255, 0x87 / 255),
  violet: rgb(0x5a / 255, 0x1f / 255, 0xa8 / 255),
  rule: rgb(0xe4 / 255, 0xe0 / 255, 0xee / 255),
};

// The letter's fonts have no glyph for a character in the donor's text. The
// PDF would show an empty box, so a person must write this letter.
export class UnprintableText extends Error {}

const PAGE = { width: 612, height: 792, margin: 64 };

export function formatAmount(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountCents / 100);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "America/New_York",
  }).format(date);
}

// Donor text comes from Checkout. Drop control characters and cap the length
// so a value cannot break the layout or the email.
export function cleanText(text: string, max: number): string {
  const clean = text
    .normalize("NFC")
    // Invisible characters that come along with pasted text.
    .replace(/[\u00ad\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g, "")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Count code points, so a cut never splits an emoji in two.
  const chars = Array.from(clean);
  return chars.length > max ? `${chars.slice(0, max - 1).join("").trimEnd()}…` : clean;
}

// Shortens one line with an ellipsis until it fits the width.
function fit(text: string, font: PDFFont, size: number, width: number): string {
  if (font.widthOfTextAtSize(text, size) <= width) return text;
  const chars = Array.from(text);
  while (chars.length > 1 && font.widthOfTextAtSize(`${chars.join("")}…`, size) > width) {
    chars.pop();
  }
  return `${chars.join("").trimEnd()}…`;
}

async function embedSignature(doc: PDFDocument) {
  // The signature image is a base64 PNG in an env var, never in this public
  // repo. Without it, or if it does not load, the letter ends with the typed
  // name only.
  const value = process.env.DONATION_LETTER_SIGNATURE_PNG?.trim();
  if (!value) return null;
  try {
    const base64 = value.replace(/^data:[^,]*,/, "");
    return await doc.embedPng(Buffer.from(base64, "base64"));
  } catch (error) {
    console.error("gift letter: DONATION_LETTER_SIGNATURE_PNG is not a valid PNG", error);
    return null;
  }
}

export function letterFilename(gift: Gift): string {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
  }).format(gift.receivedAt);
  return `patchwork-labs-gift-letter-${day}.pdf`;
}

function assertPrintable(texts: string[], fonts: PDFFont[]) {
  const sets = fonts.map((font) => new Set(font.getCharacterSet()));
  const missing = new Set(
    Array.from(texts.join("")).filter(
      (char) =>
        // Poppins has Devanagari, but fontkit throws when it shapes it.
        /\p{Script=Devanagari}/u.test(char) ||
        sets.some((set) => !set.has(char.codePointAt(0)!)),
    ),
  );
  if (missing.size === 0) return;
  const codes = Array.from(missing)
    .slice(0, 5)
    .map((char) => `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`);
  throw new UnprintableText(
    `the letter font cannot show the donor's name or address (${codes.join(", ")})`,
  );
}

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// pdf-lib has no letter spacing, so spaced capitals are drawn one by one.
function drawSpaced(
  page: PDFPage,
  text: string,
  opts: { x: number; y: number; size: number; font: PDFFont; tracking: number; color: ReturnType<typeof rgb> },
) {
  let x = opts.x;
  for (const char of text) {
    page.drawText(char, { x, y: opts.y, size: opts.size, font: opts.font, color: opts.color });
    x += opts.font.widthOfTextAtSize(char, opts.size) + opts.tracking;
  }
}

export async function buildGiftLetter(gift: Gift): Promise<Uint8Array> {
  const [regularBytes, mediumBytes, semiBoldBytes, logoBytes] = await Promise.all(
    ["Poppins-Regular.ttf", "Poppins-Medium.ttf", "Poppins-SemiBold.ttf", "logo.png"].map(
      (file) => readFile(path.join(ASSETS, file)),
    ),
  );

  // Fixed dates keep the PDF the same on a retried event (pdf-lib seeds its
  // font subset names, so they do not change between runs either).
  const doc = await PDFDocument.create({ updateMetadata: false });
  doc.registerFontkit(fontkit);
  doc.setCreationDate(gift.receivedAt);
  doc.setModificationDate(gift.receivedAt);
  doc.setProducer(LEGAL_NAME);
  doc.setCreator(LEGAL_NAME);
  doc.setTitle(`Gift acknowledgment, ${LEGAL_NAME}`);
  doc.setAuthor(LEGAL_NAME);
  doc.setSubject(`Acknowledgment of a gift received ${formatDate(gift.receivedAt)}`);

  const regular = await doc.embedFont(regularBytes, { subset: true });
  const medium = await doc.embedFont(mediumBytes, { subset: true });
  const semiBold = await doc.embedFont(semiBoldBytes, { subset: true });
  assertPrintable([gift.donorName, ...gift.addressLines], [regular, medium]);
  const logo = await doc.embedPng(logoBytes);
  const signature = await embedSignature(doc);

  const page = doc.addPage([PAGE.width, PAGE.height]);
  const left = PAGE.margin;
  const right = PAGE.width - PAGE.margin;
  const width = right - left;

  // Letterhead: logo, name, tagline, contact block, then the patch stripe.
  const top = PAGE.height - 52;
  const logoSize = 50;
  page.drawImage(logo, { x: left, y: top - logoSize, width: logoSize, height: logoSize });
  drawSpaced(page, "PATCHWORK LABS", {
    x: left + logoSize + 14,
    y: top - 24,
    size: 17,
    font: medium,
    tracking: 2.6,
    color: COLORS.night,
  });
  drawSpaced(page, "A REGISTERED 501(C)(3) NONPROFIT ORGANIZATION", {
    x: left + logoSize + 14,
    y: top - 40,
    size: 6.5,
    font: regular,
    tracking: 1.1,
    color: COLORS.inkSoft,
  });
  const contact = [
    MAILING_ADDRESS.slice(0, 2).join(", "),
    `${DONATE_EMAIL}  ·  ${SITE_URL.replace(/^https?:\/\//, "")}`,
    `EIN ${EIN}`,
  ];
  contact.forEach((line, i) => {
    const size = 7.5;
    page.drawText(line, {
      x: right - regular.widthOfTextAtSize(line, size),
      y: top - 14 - i * 11,
      size,
      font: regular,
      color: COLORS.inkSoft,
    });
  });

  const stripeY = top - logoSize - 16;
  const segments: [number, ReturnType<typeof rgb>][] = [
    [584, COLORS.grape],
    [312, COLORS.night],
    [428, COLORS.sky],
    [272, COLORS.teal],
    [350, COLORS.violet],
  ];
  const gap = 4;
  const total = segments.reduce((sum, [w]) => sum + w, 0);
  const usable = width - gap * (segments.length - 1);
  let x = left;
  for (const [w, color] of segments) {
    const segment = (w / total) * usable;
    page.drawRectangle({ x, y: stripeY, width: segment, height: 3, color });
    x += segment + gap;
  }

  // Body.
  const body = 10;
  const leading = 15.5;
  let y = stripeY - 40;
  const line = (text: string, font = regular, color = COLORS.ink, size = body) => {
    page.drawText(fit(text, font, size, width), { x: left, y, size, font, color });
    y -= leading;
  };
  const paragraph = (text: string) => {
    for (const row of wrap(text, regular, body, width)) line(row);
    y -= 7;
  };

  const amount = formatAmount(gift.amountCents, gift.currency);
  const date = formatDate(gift.receivedAt);

  line(date);
  y -= leading;
  line(gift.donorName, medium);
  for (const row of gift.addressLines) line(row, regular, COLORS.inkSoft);
  y -= leading;
  line("Re: Acknowledgment of your gift", semiBold, COLORS.night);
  y -= 6;
  line(`Dear ${gift.donorName},`);
  y -= 6;
  paragraph(
    `Thank you for your gift of ${amount} to ${LEGAL_NAME}, received on ${date}. Your gift pays for compute, hardware grants and the community programs that help makers finish what they start.`,
  );
  paragraph(
    `${LEGAL_NAME} is a tax-exempt organization under section 501(c)(3) of the Internal Revenue Code, EIN ${EIN}. No goods or services were provided in exchange for your contribution. Your gift is tax-deductible to the extent the law allows.`,
  );
  paragraph(
    `Please keep this letter for your tax records. If you have a question about your gift, email ${DONATE_EMAIL}.`,
  );

  // Gift summary.
  y -= 4;
  const rows: [string, string][] = [
    ["Donor", gift.donorName],
    ["Amount", amount],
    ["Date received", date],
    ["Method", "Online, through Stripe"],
    ["Reference", gift.reference],
    ["Goods or services provided", "None"],
  ];
  const boxTop = y + 10;
  const rowHeight = 17;
  const boxHeight = rows.length * rowHeight + 14;
  page.drawRectangle({
    x: left,
    y: boxTop - boxHeight,
    width,
    height: boxHeight,
    borderColor: COLORS.rule,
    borderWidth: 1,
  });
  rows.forEach(([label, value], i) => {
    const rowY = boxTop - 20 - i * rowHeight;
    page.drawText(label, { x: left + 14, y: rowY, size: 9, font: medium, color: COLORS.inkSoft });
    page.drawText(fit(value, regular, 9, width - 184), {
      x: left + 170,
      y: rowY,
      size: 9,
      font: regular,
      color: COLORS.ink,
    });
  });
  y = boxTop - boxHeight - 30;

  // Sign-off.
  const signer = DONOR_CONTACTS[0];
  line("With thanks,");
  if (signature) {
    const sigWidth = 130;
    const sigHeight = (signature.height / signature.width) * sigWidth;
    page.drawImage(signature, {
      x: left - 4,
      y: y - sigHeight + 12,
      width: sigWidth,
      height: sigHeight,
    });
    y -= sigHeight;
  } else {
    y -= 8;
  }
  line(signer.name, medium);
  line(`${signer.role}, ${LEGAL_NAME}`, regular, COLORS.inkSoft, 9);

  // Footer, as on the letterhead.
  const footer = `${LEGAL_NAME}  ·  a registered 501(c)(3) nonprofit organization  ·  EIN ${EIN}`;
  page.drawText(footer, {
    x: (PAGE.width - regular.widthOfTextAtSize(footer, 7.5)) / 2,
    y: 36,
    size: 7.5,
    font: regular,
    color: COLORS.inkSoft,
  });

  return doc.save();
}
