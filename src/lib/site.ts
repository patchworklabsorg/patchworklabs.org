// Central place for links/contact info used across the site.
// Joining the Slack goes through Weave, our account system: this address
// redirects to the onboarding page, which walks people through each step.
export const SLACK_URL = "https://slack.patchworklabs.org";
// The same address for a link on this site. Weave keeps the UTM values with the
// account, so we can see which link brought someone. The site itself tracks
// nothing. `placement` names the link, for example "nav".
export function slackUrl(placement: string) {
  return `${SLACK_URL}/?utm_source=patchworklabs.org&utm_medium=website&utm_content=${placement}`;
}
export const CONTACT_EMAIL = "team@patchworklabs.org";
// Questions about personal data, takeout and deletion (the data page and the privacy policy).
export const PRIVACY_EMAIL = "privacy@patchworklabs.org";
// Financial contributions and project collaborations go straight to Jasper.
export const DONATE_EMAIL = "mayonej@patchworklabs.org";
// Jasper and Kieran share donor work. The donate page lists both.
export const DONOR_CONTACTS = [
  {
    name: "Jasper Mayone",
    role: "Founder & Director of Programs",
    email: "mayonej@patchworklabs.org",
  },
  {
    name: "Kieran Klukas",
    role: "Board Secretary/Treasurer",
    email: "klukask@patchworklabs.org",
  },
] as const;
// A Google Group that gets a blind copy of every gift letter, with the PDF.
// The group archive is the searchable record of all letters sent. It holds
// donor PII (name, email, postal address, amount): keep it to Jasper and
// Kieran, with conversations visible to members only.
export const GIFT_LETTER_ARCHIVE_EMAIL = "receipts@patchworklabs.org";
export const DONATE_PATH = "/donate";
// The Stripe Payment Link for card gifts (Patchwork Labs account, donor picks
// the amount, redirects to /donate/thanks). While this is null, the donate page
// hides the card button and the card section.
export const DONATE_CARD_URL: string | null =
  "https://donate.stripe.com/28EeVd010a5F9w10t3gnK00";
// The same link by id. The Stripe webhook uses it to tell a gift from any other
// Checkout payment.
export const DONATION_PAYMENT_LINK_ID = "plink_1UmhoYDduZ7u8AmiG2DyKwbL";

// The organization exactly as the IRS lists it. Donor-advised funds, checks
// and bequests must use this name, EIN and address.
export const LEGAL_NAME = "Patchwork Labs";
export const EIN = "39-3310316";
export const MAILING_ADDRESS = [
  "36 Old Quarry Road",
  "Fayston, VT 05673",
  "United States",
] as const;
// Project Ganymede inbox: questions and resource donations.
export const GANYMEDE_EMAIL = "ganymede@patchworklabs.org";
// Krater is the Ganymede application and compute portal. Applicants sign in
// with their Patchwork account through Weave.
export const KRATER_URL = "https://krater.patchworklabs.org";

export const SITE_URL = "https://patchworklabs.org";

// "What we do with your data": the public page on ID checks, ID images,
// demographics, deletion and the Knot. Weave links to the same address.
export const DATA_PAGE_PATH = "/your-data";
