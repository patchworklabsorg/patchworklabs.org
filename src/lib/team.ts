export type TeamMember = {
  name: string;
  pronouns?: string;
  role: string;
  email?: string;
  bio: string[];
  patchColor: string;
  /** Path under /public, e.g. "/team/jasper-headshot.jpg". Falls back to initials. */
  photo?: string;
  /** The digital card at /team/<slug>. Leave it out and there is no card. */
  card?: {
    slug: string;
    firstName: string;
    lastName: string;
    /** What the quilt block shows, for its alt text. The art is
        /team/cards/<slug>.svg, and <slug>-qr.svg is the QR code. */
    block: string;
    /** The stitch colour under the block. */
    seam: string;
  };
};

// TODO: YC (Infrastructure Lead) removed for now — re-add once there's a
// name and bio.
export const team: TeamMember[] = [
  {
    name: "Jasper Mayone",
    pronouns: "he/they",
    role: "Founder & Director of Programs",
    email: "mayonej@patchworklabs.org",
    patchColor: "bg-grape-soft",
    photo: "/team/jasper-card.jpg",
    card: {
      slug: "jasper",
      firstName: "Jasper",
      lastName: "Mayone",
      block: "Card Trick quilt block, four interlocking cards",
      seam: "border-grape",
    },
    bio: [
      "Jasper is the Founder & Director of Programs at Patchwork.",
      "A computer science major at Wentworth Institute of Technology in Boston, Jasper is an organizer and big-picture thinker who’s happiest turning ideas into real projects. That instinct is what led them to start Patchwork Labs, where they steer both the mission and the day-to-day operations.",
      "Jasper is also a passionate advocate for a safer internet, contributing to open source projects focused on web security and privacy. Among them is phish.directory, a free and open source phishing directory, where Jasper serves as lead maintainer.",
      "When they’re not building something, you’ll find Jasper reading, out in the great outdoors, taking photos, cooking, or programming for fun.",
    ],
  },
  {
    name: "Kieran Klukas",
    pronouns: "he/him",
    role: "Board Secretary/Treasurer",
    email: "klukask@patchworklabs.org",
    patchColor: "bg-teal-soft",
    photo: "/team/kieran-v2.png",
    card: {
      slug: "kieran",
      firstName: "Kieran",
      lastName: "Klukas",
      block: "Log Cabin quilt block",
      seam: "border-teal",
    },
    bio: [
      "Kieran is the Board Secretary for Patchwork.",
      "He is currently studying Cyber Operations and Computer Engineering at Cedarville University. With a huge passion for robotics and hardware, you can usually find him either tinkering with a board or fixing up his homelab. Solving the little problems in life is his passion, which leads to many a weekend project.",
    ],
  },
  {
    name: "Dominic Petrarca",
    pronouns: "he/him",
    role: "Board Member",
    email: "petrarcad@patchworklabs.org",
    patchColor: "bg-violet-soft",
    photo: "/team/dominic-headshot.jpg",
    card: {
      slug: "dominic",
      firstName: "Dominic",
      lastName: "Petrarca",
      block: "Flying Geese quilt block, with one goose going its own way",
      seam: "border-orchid",
    },
    bio: [
      "Dominic is a Board Member at Patchwork.",
      "A young entrepreneur with an interest in design and engineering, Dominic is taking a gap year to get broader experience before going on to college and a career.",
      "Outside of work, you can usually find Dominic at the gym or at home making something, whether that’s a CAD model, music, or a graphic design project.",
    ],
  },
  {
    name: "Adam Sidwa",
    pronouns: "he/him",
    role: "Project Ganymede Administrator",
    email: "sidwaa@patchworklabs.org",
    patchColor: "bg-orchid-soft",
    photo: "/team/adam-headshot.jpg",
    card: {
      slug: "adam",
      firstName: "Adam",
      lastName: "Sidwa",
      block: "Sailboat quilt block",
      seam: "border-sky",
    },
    bio: [
      "Adam is an avid scout, backpacking for 21 days at Philmont and attending National Jamboree this summer. He’s also an avid sailor, on the water since he was 6 and founder of his school’s sailing team.",
      "When he’s not scouting, sailing, or at school, he’s working on personal projects: developing his combat robot, building a SaaS app, and running Project Ganymede. He’s heading into his junior year at Fairfield Warde High School.",
    ],
  }
];

export type CardMember = TeamMember & {
  email: string;
  card: NonNullable<TeamMember["card"]>;
};

// The members with a digital card. A card needs an email address.
export const cardMembers = team.filter(
  (member): member is CardMember => Boolean(member.card && member.email),
);

export function findCard(slug: string) {
  return cardMembers.find((member) => member.card.slug === slug);
}
