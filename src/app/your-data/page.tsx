import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import DeletionPipeline from "@/components/your-data/deletion-pipeline";
import KnotDiagram from "@/components/your-data/knot-diagram";
import RetentionTable from "@/components/your-data/retention-table";
import RetentionTimeline from "@/components/your-data/retention-timeline";
import VerificationFlow from "@/components/your-data/verification-flow";
import {
  PRIVACY_EMAIL,
  DATA_PAGE_PATH,
  SITE_URL,
  slackUrl,
} from "@/lib/site";

// Public, plain-English version of how Weave handles ID checks and personal
// data. Use <Placeholder> (components/your-data/placeholder) for a number
// that is not decided yet: it blocks a production deploy until it is replaced.

const description =
  "How we check IDs for program resources, what we collect and why, and what happens to your data when you delete your account. Written for members and their parents or guardians.";

// Page-level openGraph/twitter replace the layout's objects wholesale, so the
// shared image and site fields are repeated here.
export const metadata: Metadata = {
  title: "What we do with your data",
  description,
  alternates: { canonical: DATA_PAGE_PATH },
  openGraph: {
    title: "What we do with your data | Patchwork Labs",
    description,
    url: `${SITE_URL}${DATA_PAGE_PATH}`,
    siteName: "Patchwork Labs",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Patchwork Labs: a community of makers, stitched together from around the world.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "What we do with your data | Patchwork Labs",
    description,
    images: ["/og.png"],
  },
};

const sections = [
  { id: "open", label: "The community is open" },
  { id: "id-check", label: "The ID check" },
  { id: "didit", label: "The ID check with Didit" },
  { id: "collect", label: "What we collect" },
  { id: "under-18", label: "Members under 18" },
  { id: "demographics", label: "Demographics" },
  { id: "id-images", label: "Your ID images" },
  { id: "delete", label: "Download or delete" },
  { id: "what-delete-deletes", label: "What delete deletes" },
  { id: "knot", label: "The Knot" },
];

const collected = [
  {
    title: "Your ID",
    body: "A photo or scan of a government ID: a passport, a national ID card, a driving licence or a residence permit. If you use the ID check with Didit, Didit gets the photo and we never do. We use it to check that you are a real person, and to confirm your age and where you live. We use it for the ID check and nothing else.",
    className: "bg-grape-soft patch-tilt-l",
  },
  {
    title: "A face template at Didit",
    body: "Only if you use the ID check with Didit. Didit turns your selfie into a template: numbers, not a photo. Didit keeps it for us for up to 365 days, to spot one person who verifies under two names. A parent or guardian who shows their ID to Didit gets a template too. We never hold it ourselves.",
    className: "bg-orchid-soft patch-tilt-r",
  },
  {
    title: "The call record",
    body: "Who was on your video call, when it happened, the type of ID we looked at, the result, and the reason. The person who did the call writes this down. There is no video or audio.",
    className: "bg-teal-soft patch-tilt-r",
  },
  {
    title: "US residency",
    body: "Whether you live in the US, the US state, the type of document that showed it, and the date. Some compute partners are open only to people who live in the US. We never ask about citizenship. If your ID does not show a US address, you can send a school enrollment record or a parent's or guardian's ID and address. We delete that document on the same schedule as your ID images. After the check, nobody can open it. A yes result is good for 12 months, or until you move to another state or country.",
    className: "bg-teal-soft patch-tilt-l",
  },
  {
    title: "Demographic answers",
    body: "Your gender, which you tell us yourself, and an age range that comes from your birthday. Funders ask us for totals, so we ask you. Only the totals ever leave the vault.",
    className: "bg-sky-soft patch-tilt-l",
  },
  {
    title: "Parent or guardian contact",
    body: "For members under 18, the name and email address of a parent or guardian, and their consent.",
    className: "bg-orchid-soft patch-tilt-r",
  },
  {
    title: "Grant records",
    body: "Which grants you got, and the money records that tax law and our funders make us keep.",
    className: "bg-violet-soft patch-tilt-l",
  },
  {
    title: "The Knot",
    body: "A one-way fingerprint made at your ID check. It stops one person from getting around a block, or a program’s limit on grants per person, under a new name. More about it below.",
    className: "bg-grape-soft patch-tilt-r",
  },
];

function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mt-6 max-w-2xl space-y-3 text-ink-soft">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="select-none text-grape">
            ✦
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function YourData() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6">
      {/* Hero */}
      <section className="py-12 sm:py-14">
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
          What we do with your data
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          The short version: anyone can join the community without an ID.
          Before you get program resources, like compute or grant money, we
          check your ID on a live video call that is never recorded. We delete
          your ID images 7 days after you pass, or 30 days after you
          don&rsquo;t. You can show your ID to Didit, an ID check
          company, instead. Then we never get the images, and Didit deletes
          them when we make the final decision. Nobody here can read your
          demographic answers in Weave. When you delete your account, your readable
          data goes, and we tell you exactly what stays and why.
        </p>
        <p className="mt-4 max-w-2xl text-ink-soft">
          This page is for members, and for parents and guardians of members
          under 18. Our{" "}
          <Link
            href="/privacy"
            className="font-medium text-grape hover:underline"
          >
            privacy policy
          </Link>{" "}
          covers everything else we collect.
        </p>
        <p className="mt-4 text-sm text-ink-soft">
          Last updated December 13, 2026.
        </p>

        <nav
          aria-label="On this page"
          className="patch mt-8 max-w-2xl bg-paper p-5 text-sm"
        >
          <p className="font-display font-bold">On this page</p>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="text-grape hover:underline"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* The community is open */}
      <section id="open" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">
          The community is open
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="patch bg-teal-soft p-6 patch-tilt-l">
            <h3 className="font-display text-xl font-bold">
              No ID to join or talk
            </h3>
            <p className="mt-2 text-ink-soft">
              You can{" "}
              <a
                href={slackUrl("your-data")}
                className="font-medium text-grape hover:underline"
              >
                join the Slack
              </a>
              , ask questions, and share what you build. You never show us an
              ID for that.
            </p>
          </div>
          <div className="patch bg-grape-soft p-6 patch-tilt-r">
            <h3 className="font-display text-xl font-bold">
              An ID check for program resources
            </h3>
            <p className="mt-2 text-ink-soft">
              Compute, server access, and grant money are real resources. So
              before you get them, we check that you are a real person, how old
              you are, and where you live. Some of this is the law. Some of it
              stops one person from getting around a block, or a program&rsquo;s
              limit on grants per person.
            </p>
          </div>
        </div>
      </section>

      {/* The ID check */}
      <section id="id-check" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">How the ID check works</h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Everyone gets the same check. Our own team does too. There are no
          shortcuts, because shortcuts are where fraud gets in. You can
          do it with us, in the four steps below. Or you can{" "}
          <a href="#didit" className="font-medium text-grape hover:underline">
            do it with Didit
          </a>{" "}
          instead.
        </p>

        <VerificationFlow />

        <ol className="mt-8 max-w-2xl space-y-4 text-ink-soft">
          <li>
            <span className="font-semibold text-ink">1. Send your ID.</span>{" "}
            Before the call, you send a photo or scan of your ID.
          </li>
          <li>
            <span className="font-semibold text-ink">2. We check it.</span> A
            person on our small verification team looks at it. If there is a
            problem, like a blurry photo, we tell you what to fix and you send
            it again.
          </li>
          <li>
            <span className="font-semibold text-ink">3. A live video call.</span>{" "}
            You hold up your ID, and we check that your face matches it. A live
            call is much harder to fake than a photo.
          </li>
          <li>
            <span className="font-semibold text-ink">4. A decision.</span> Pass
            or not, the person on the call writes down the result and the
            reason.
          </li>
        </ol>

        <div className="patch mt-8 max-w-2xl bg-orchid-soft p-6 sm:p-8">
          <h3 className="font-display text-2xl font-bold">
            We never record the call
          </h3>
          <p className="mt-3 text-ink-soft">
            No video. No audio. No screenshots. The only thing we keep is what
            the person on the call writes down: who was there, when, which ID
            we looked at, the result, and the reason. A video we never saved
            can&rsquo;t be leaked, stolen, or handed over.
          </p>
        </div>

        <h3 className="font-display mt-10 text-2xl font-bold">
          If you don&rsquo;t pass
        </h3>
        <Bullets
          items={[
            <>
              It isn&rsquo;t the end. After a wait of 14 days, you can start
              again from step 1.
            </>,
            "Your next try is always with a different person. No one person can fail you again and again.",
            "If a second call does not pass, the verification team lead looks at the whole history together, so you are not stuck in a loop.",
            "Every try is written down and linked to the one before it, so if you disagree with a result, we can look at what really happened.",
          ]}
        />

        <h3 className="font-display mt-10 text-2xl font-bold">
          How long a pass lasts
        </h3>
        <Bullets
          items={[
            "A pass has no time limit. You don’t check again every year.",
            "We ask for a new check only if your birthday or your legal name changes on your account, or after we review a block flag on your record. We tell you why.",
          ]}
        />
      </section>

      {/* The ID check with Didit */}
      <section id="didit" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">
          The ID check with Didit
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Didit is an identity verification company. You can choose this way
          on your verification page. You can always choose the upload and the
          call instead.
        </p>
        <ol className="mt-8 max-w-2xl space-y-4 text-ink-soft">
          <li>
            <span className="font-semibold text-ink">
              1. You show your ID to Didit.
            </span>{" "}
            On Didit&rsquo;s page, you take a photo of your ID and a selfie.
            We never get the photos.
          </li>
          <li>
            <span className="font-semibold text-ink">2. Didit checks them.</span>{" "}
            Didit checks that the ID is real, that you are a live person, and
            that your face matches the ID.
          </li>
          <li>
            <span className="font-semibold text-ink">
              3. Didit tells us what the ID says.
            </span>{" "}
            We get the details on your ID, like your name, your birthday and
            the document number. We compare them with your account and make
            the{" "}
            <a href="#knot" className="font-medium text-grape hover:underline">
              Knot
            </a>{" "}
            fingerprints from them. We do not keep the details.
          </li>
          <li>
            <span className="font-semibold text-ink">4. A decision.</span> If
            everything matches your account and the Knot finds no other
            account, you are verified, with no video call. If the name or the
            birthday on your ID is different from your account, the check
            stops, and you start again with Didit or with an upload. The
            check stops too if Didit declines the ID or cannot read it. In some
            cases you still have the video call, for example when your ID
            shows only the city where you were born.
          </li>
        </ol>

        <div className="patch mt-8 max-w-2xl bg-orchid-soft p-6 sm:p-8">
          <h3 className="font-display text-2xl font-bold">
            What Didit gets, and what it keeps
          </h3>
          <Bullets
            items={[
              "We send Didit your Weave ID and the id of the check, so the check is filed under the right account. Didit keeps it with the template of your face. We do not send your name or your email address. Didit reads your name from the ID you show.",
              "Didit stores the photos of your ID and your selfie in the European Union. Didit keeps them until we make the final decision: right after Didit’s check, or after your video call if you need one. Then we tell Didit to delete them, and the details it read. That is true if you pass and if you don’t, and also when the check stops or you delete your account first.",
              "Didit keeps one thing after that: a template of your face. It is a list of numbers, not a photo. Didit compares each new selfie with the templates, only for us. It shows when one person tries to verify under two names.",
              "Didit keeps the template for up to 365 days. We tell Didit to delete it sooner when you delete your account.",
              "If a face matches a template under a different name, that is a signal for our verification team, not a decision. A person on the team looks at it, and nobody is denied by the match alone.",
            ]}
          />
        </div>

        <h3 className="font-display mt-10 text-2xl font-bold">
          If you are under 18
        </h3>
        <Bullets
          items={[
            "You show your own ID to Didit, like everyone else.",
            "Your parent or guardian can show their ID to Didit too, from the page where they gave consent. If you both pass, you need no video call. If they would rather not, you do the call together.",
            "From your parent or guardian’s check, we keep only the result and the date. We check that they are 18 or older, and that the name on the ID is the name they signed with. We keep no detail from their ID.",
            "For your parent or guardian’s check, we send Didit the id of their consent and your Weave ID, and no name. Didit deletes the photos when we record their result.",
            "Didit keeps a face template for your parent or guardian too, for up to 365 days. We tell Didit to delete it sooner when they take back their consent, or when you delete your account.",
          ]}
        />
      </section>

      {/* What we collect */}
      <section id="collect" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">
          What we collect, and why
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          This is the data that the ID check and our programs add to your account. Every piece
          has an answer to three questions: can you download it, can you
          delete it, and if not, which rule makes us keep it and for how long.
          The table under &ldquo;What delete actually deletes&rdquo; gives
          each answer.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {collected.map((c) => (
            <div key={c.title} className={`patch p-6 ${c.className}`}>
              <h3 className="font-display text-xl font-bold">{c.title}</h3>
              <p className="mt-2 text-ink-soft">{c.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-2xl text-ink-soft">
          Sensitive data is encrypted when we store it. We never sell any of
          it, and we never use it for ads.
        </p>
      </section>

      {/* Minors */}
      <section id="under-18" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">Members under 18</h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Members must be 13 or older. If you are under 18, you can&rsquo;t
          sign agreements on your own, so a parent or guardian gives consent
          first. We keep their contact details on file while you take part.
        </p>
        <Bullets
          items={[
            "A parent or guardian must be on the video call with you. You can’t pass the check without them. The one exception is the ID check with Didit: if you and your parent or guardian both pass it, there is no call.",
            "We keep the guardian contact until you turn 18 or leave the program. When you delete your account, we delete it.",
            <>
              Parents and guardians can email{" "}
              <a
                href={`mailto:${PRIVACY_EMAIL}`}
                className="font-medium text-grape hover:underline"
              >
                {PRIVACY_EMAIL}
              </a>{" "}
              any time to ask what we have, or to ask us to delete it.
            </>,
          ]}
        />
      </section>

      {/* Demographics */}
      <section id="demographics" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">
          Your demographic answers
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Funders want to know who our programs reach, like how many members
          are in each age range. So we ask you some questions about yourself.
          Here is how we protect your answers.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="patch bg-sky-soft p-6 patch-tilt-l">
            <h3 className="font-display text-xl font-bold">
              Your answers come from you
            </h3>
            <p className="mt-2 text-ink-soft">
              On the call, we check that your legal name and birthday match
              your ID, and that the region you gave doesn&rsquo;t clash with
              it. Your age range comes from your birthday. We never copy
              anything from your ID into your answers, and we never check
              gender against an ID. You know who you are.
            </p>
          </div>
          <div className="patch bg-violet-soft p-6 patch-tilt-r">
            <h3 className="font-display text-xl font-bold">
              Nobody can read them in Weave
            </h3>
            <p className="mt-2 text-ink-soft">
              Your answers are locked in an encrypted vault. Nobody can read
              them in Weave. No screen, export, or admin page shows them. The
              only key that opens the vault is kept offline by a few key
              holders. They use it only for the run that counts the totals,
              and every run is logged.
            </p>
          </div>
        </div>
        <Bullets
          items={[
            "The only thing that comes out of the vault is totals, like “40 members aged 13 to 15”.",
            <>
              If a group is very small, we hide it, so nobody can work out who
              is in it. A group needs at least 10 people before we show it.
            </>,
            "When you delete your account, your sealed answers are cut off from your account. They wait, with no link to you, until our next report run. That run adds them to the totals as general ranges and then deletes them.",
          ]}
        />
      </section>

      {/* ID images */}
      <section id="id-images" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">Your ID images</h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          This is about the images you send to us. If you use the ID check
          with Didit, we never get your images. Your ID images are encrypted
          from the moment they arrive until we delete them. Sealing is how we lock them until then. It is not a way
          to keep them longer. Here is what happens, in order:
        </p>
        <ol className="mt-6 max-w-2xl space-y-4 text-ink-soft">
          <li>
            <span className="font-semibold text-ink">1. You send them.</span>{" "}
            We encrypt them as soon as they arrive.
          </li>
          <li>
            <span className="font-semibold text-ink">2. We check them.</span>{" "}
            One person on our verification team at a time checks your ID
            before the call. If they hand the check to a teammate, that is
            logged. Each of them can see the images only until that check
            ends, and every look is logged.
          </li>
          <li>
            <span className="font-semibold text-ink">3. We seal them.</span>{" "}
            When that check ends, we seal the images. From then on, a team
            member can see them only with a written reason and the approval
            of two of our three key holders.
          </li>
          <li>
            <span className="font-semibold text-ink">4. We delete them.</span>{" "}
            We delete them 7 days after you pass. If you don&rsquo;t pass, or
            we ask you for a new photo, we delete them 30 days after that
            result. If our verification team lead reviews your check, we
            wait until the review ends. If the 30 days are already over by
            then, we delete them at once.
          </li>
        </ol>
        <p className="mt-4 max-w-2xl text-ink-soft">
          If you stop before the call, we keep your images locked until you
          write to us or delete your account. Then we delete them.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div className="patch bg-grape-soft p-5 patch-tilt-l">
            <h3 className="font-display text-lg font-bold">
              <span className="block text-3xl text-grape">2 of 3</span>
              <span className="mt-1 block">key holders</span>
            </h3>
            <p className="mt-2 text-sm text-ink-soft">
              Three named people hold hardware keys. After the check before the
              call, a sealed ID image opens only when two of them approve with
              their keys. Then only the team member who asked, with a written
              reason, sees it, one time. Nobody can open one alone. There is
              no folder of IDs to browse.
            </p>
          </div>
          <div className="patch bg-teal-soft p-5">
            <h3 className="font-display text-lg font-bold">
              <span className="block text-3xl text-ink">Every</span>
              <span className="mt-1 block">access is logged</span>
            </h3>
            <p className="mt-2 text-sm text-ink-soft">
              If anyone opens a stored image, the key holders who approved it
              and the verification team lead are told right away. Our board
              sees every one in its regular report.
            </p>
          </div>
          <div className="patch bg-orchid-soft p-5 patch-tilt-r">
            <h3 className="font-display text-lg font-bold">
              <span className="block text-3xl text-orchid">You</span>
              <span className="mt-1 block">are told</span>
            </h3>
            <p className="mt-2 text-sm text-ink-soft">
              We tell you 72 hours after the image is opened. The only
              exception is an active fraud investigation. Then an owner or our
              verification team lead must agree to the wait (never the person
              who asked for it), and we still tell you at most 30 days later.
            </p>
          </div>
        </div>
      </section>

      {/* Download or delete */}
      <section id="delete" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">
          Download or delete your data
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          You can download a copy of your data from your account. You can also
          delete your account and everything that no law, funder contract, or
          fraud rule makes us keep. This is real deletion, not just hiding your
          account. It follows the same written steps every time, and every run
          is logged.
        </p>
        <p className="mt-4 max-w-2xl text-ink-soft">
          Deleting your Weave account does not delete your Slack account or
          your messages. Ask us to remove those too.
        </p>
        <p className="mt-4 max-w-2xl text-ink-soft">
          If you don&rsquo;t sign in for 5 years, we delete your account with
          the same steps. We email you 60 days and 7 days before. Any sign-in
          resets the clock.
        </p>

        <DeletionPipeline />

        <div className="patch mt-8 max-w-2xl bg-teal-soft p-6">
          <h3 className="font-display text-xl font-bold">Your deletion receipt</h3>
          <p className="mt-2 text-ink-soft">
            At the end you get a receipt. It lists what we deleted, what we
            kept, and the rule or law that makes us keep each thing. No
            surprises.
          </p>
        </div>
      </section>

      {/* What delete actually deletes */}
      <section id="what-delete-deletes" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">
          What delete actually deletes
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Here is every kind of data, and what happens to it when you delete
          your account. Each one is deleted, added to anonymous totals, or kept
          for a set time because a rule or law makes us.
        </p>

        <RetentionTable />

        <p className="mt-6 max-w-2xl text-ink-soft">
          About the totals: they are just counts, like &ldquo;12 members from
          Canada got a grant in 2026&rdquo;. They have no names and no rows
          for single people. We hide small groups here too, so it is very hard
          to trace a total back to one person.
        </p>

        <RetentionTimeline />
      </section>

      {/* The Knot */}
      <section id="knot" className="scroll-mt-6 py-8">
        <h2 className="font-display text-3xl font-bold">
          The Knot: the one thing we keep
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          When you cut a thread, the knot stays tied. We want deleting your
          account to be real. We also need to stop someone from deleting
          everything and coming back as a &ldquo;new&rdquo; person to get
          around a block, or a program&rsquo;s limit on grants per person.
          The Knot lets us do both.
        </p>

        <KnotDiagram />

        <h3 className="font-display mt-10 text-2xl font-bold">
          What the Knot is
        </h3>
        <Bullets
          items={[
            "At your ID check, we turn a few details from your ID into fingerprints with a one-way function. We can check if a new fingerprint matches an old one. We can’t turn a fingerprint back into your name or ID number.",
            "Some fingerprints are strong: they come from an ID number, so a match means the same person. Some are medium: if your ID shows where you were born, they come from your legal name, birthday and country of birth together, which two people almost never share. Some are soft: they come from your legal name and birthday, which two different people can share.",
            "We also make name fingerprints from parts of your full name, so a middle name that is on one ID and not on another doesn’t hide a match.",
            "If you verify again with a new ID while your account is open, the new fingerprint joins your set.",
            "If your legal name changes, you show us the new document. Two of our team sign off, the new fingerprints join your set, and you keep your standing.",
          ]}
        />

        <h3 className="font-display mt-10 text-2xl font-bold">
          What it holds, and what it never does
        </h3>
        <Bullets
          items={[
            "Besides the fingerprints, the Knot holds only two things: a yes/no flag for whether you are blocked from our programs, and which program grants you got.",
            <>
              The grant list is how we keep grant limits fair. Each program
              sets its own limit on grants per person, and some programs have
              no limit. Where there is a limit, the program lead can approve
              one more in a rare case, with sign-off from a board member and a
              written reason.
            </>,
            "It holds no name, no reason, and no history. Reasons live in the ID check records, and those are destroyed when their time is up.",
            "If you come back in good standing, you simply verify again like anyone else. You start fresh, but the grants you already got still count toward each program’s limit.",
            "A name, birthday and country of birth match counts as the same person, and a second person joins your call. The grants and the block flag carry over, as with a strong match. If the two of them are sure that you are a different person, they write down why, and nothing is linked.",
            "A name and birthday match on its own can only bring in a second person to take a closer look. It can never deny you on its own. A name and birthday alone can call a human, but they can’t decide anything.",
            "Honest note: a fingerprint can’t be reversed. We make the fingerprints with a secret key that we keep apart from the database. But someone who had that key and already knew your details could make the same fingerprint and compare. That is why we protect the Knot as carefully as everything else.",
          ]}
        />
      </section>

      {/* Questions */}
      <section className="py-8 pb-16">
        <h2 className="font-display text-3xl font-bold">Questions</h2>
        <div className="patch mt-8 max-w-2xl bg-orchid-soft p-6 sm:p-8">
          <p className="text-ink-soft">
            Something here unclear, or something you want to check? Email{" "}
            <a
              href={`mailto:${PRIVACY_EMAIL}`}
              className="font-medium text-grape hover:underline"
            >
              {PRIVACY_EMAIL}
            </a>
            . Parents and guardians are welcome to ask too. If we change how
            we handle your data, we update this page and the date at the top,
            and big changes get announced in the Slack.
          </p>
        </div>
      </section>
    </div>
  );
}
