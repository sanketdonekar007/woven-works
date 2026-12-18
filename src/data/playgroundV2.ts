import { aiExperiments } from "@/data/aiExperiments";

/* Playground wall for /v2/playground: side projects and AI films.
   A project opens as a scrolling write-up (details come from its case study
   in data/projects.ts); a film opens in a player. */

export type Media = { src: string; kind: "image" | "video"; poster?: string; caption?: string };

export type Chapter = {
  title: string;
  note: string; // one or two lines on what the frames below show
  media: Media[];
  layout?: "phones"; // phone screenshots shown small, side by side
};

/* Details for a project with no case study in data/projects.ts. */
export type ProjectMeta = {
  title: string;
  subtitle?: string;
  intro?: string;
  role?: string;
  type?: string;
  industry?: string;
  duration?: string;
  timeline?: string;
  platforms?: string;
  quote?: string;
  accentColor?: string;
  links?: { text: string; url: string }[];
};

export type ProjectItem = {
  type: "project";
  id: string;
  slug?: string; // case study slug in data/projects.ts
  meta?: ProjectMeta; // used when there is no case study
  eyebrow?: string; // label above the title; defaults to "Side project"
  primary?: { text: string; href: string }; // main button when there is no case study
  cover: Media;
  coverRatio: number; // card shape on the wall (width / height)
  coverFocus?: string; // object-position for the crop
  chapters: Chapter[];
};

export type FilmItem = {
  type: "film";
  id: string;
  title: string;
  label: string;
  video: string;
  poster?: string;
  ratio: number; // source width / height
};

export type PlayItem = ProjectItem | FilmItem;

const img = (src: string, caption?: string): Media => ({ src, kind: "image", caption });
const vid = (src: string, caption?: string): Media => ({ src, kind: "video", caption });
const FN = "/finance";
const LU = "/lovable-uploads";
const IV = "/playground/indovance";

const projects: ProjectItem[] = [
  {
    type: "project",
    id: "bajajpay",
    slug: "bajajpay",
    cover: img(`${FN}/cover-phones.webp`),
    coverRatio: 4 / 3,
    coverFocus: "50% 20%",
    chapters: [
      {
        title: "The problem",
        note: "People pay their first bill here, then go back to the UPI app they already use. The loss happens in the quiet weeks between payments.",
        media: [img(`${FN}/problem.png`, "He pays on day 0, then nothing reaches him until the board's SMS does.")],
      },
      {
        title: "Research and audit",
        note: "With no analytics access, I worked from the live app, its documented behaviour and competitor teardowns.",
        media: [
          img(`${FN}/research.png`, "Four insights, each tied to the screen it drove."),
          img(`${FN}/audit.png`, "The live app already knows the due date and the early-pay price. It sits below the promos."),
        ],
      },
      {
        title: "Flow and wireframes",
        note: "One billing cycle with three outcomes: paid, failed, and waiting for the bill.",
        media: [
          img(`${FN}/flow.png`, "The alert budget and the autopay rules are written onto the flow."),
          img(`${FN}/wireframes.png`, "Six states, each with the three decisions behind it."),
        ],
      },
      {
        title: "Key screens",
        note: "Keep the biller after a successful payment, send one alert when the bill is out, offer autopay only after the habit shows, and make a failed payment say what happened to the money.",
        layout: "phones",
        media: [
          img(`${FN}/s-success-keep.png`, "Keep it for next month"),
          img(`${FN}/s-reminder.png`, "One alert, when it's out"),
          img(`${FN}/s-home-due.png`, "Found again on home"),
          img(`${FN}/s-autopay-offer.png`, "Autopay, offered once earned"),
          img(`${FN}/s-failed.png`, "Failure says where the money is"),
        ],
      },
      {
        title: "Foundations",
        note: "Calm finance: big numbers and short supporting text, because people scan bills rather than read them.",
        media: [img(`${FN}/foundations.png`)],
      },
      {
        title: "Before and after",
        note: "The same live screens, before and after, plus how I'd know it worked.",
        media: [
          img(`${FN}/before-after.png`),
          img(`${FN}/metrics.png`, "Test and holdout cohorts over two billing cycles, with the kill criterion named before launch."),
        ],
      },
    ],
  },
  {
    type: "project",
    id: "whatsapp",
    slug: "whatsapp",
    cover: img(`${LU}/whatsapp-header.jpg`),
    coverRatio: 16 / 10,
    chapters: [
      {
        title: "The idea",
        note: "A voice note becomes text, but only when you ask for it. It's for people who can't play audio in a meeting, on a loud commute, or because they can't hear it, and for anyone hunting for one address inside a two-minute note.",
        media: [img(`${LU}/whatsapp-header.jpg`, "Voice in, text out, inside the same bubble.")],
      },
      {
        title: "How it works",
        note: "Transcription stays hidden until you play or reveal it, runs on the device so end-to-end encryption holds, and lets you search inside the note.",
        media: [img(`${LU}/whatsapp-gif.gif`, "Play to expand, search inline, matches highlighted.")],
      },
      {
        title: "Prototype",
        note: "The flow inside the existing WhatsApp chat, with no new screens to learn.",
        media: [vid(`${LU}/whatsapp-mp4.mp4`)],
      },
      {
        title: "Edge and error states",
        note: "Offline mode, too much background noise, and a missing language pack.",
        media: [img(`${LU}/whatsapp-edge-error.png`)],
      },
    ],
  },
  {
    type: "project",
    id: "langlang",
    slug: "langlang",
    cover: img(`${LU}/langlang.png`),
    coverRatio: 7 / 5,
    chapters: [
      {
        title: "Who it's for",
        note: "Adult learners quit when streaks turn into anxiety. I mapped what they feel and how other apps keep them coming back.",
        media: [img(`${LU}/empathy-lang.png`, "Empathy map"), img(`${LU}/comp-lang.png`, "Habit loops and onboarding drop-off across competitors.")],
      },
      {
        title: "Structure and flows",
        note: "The reframe is cumulative milestone rings instead of daily streaks, carried through the app's structure and main flows.",
        media: [img(`${LU}/ia-lang.png`, "Information architecture"), img(`${LU}/userflow-lang.png`, "User flow")],
      },
      {
        title: "Onboarding and UI",
        note: "Onboarding that sets a goal before the first lesson, then the screens built on it.",
        media: [img(`${LU}/lang-onboarding.gif`, "Onboarding"), img(`${LU}/lang-ui.gif`, "High-fidelity screens")],
      },
      {
        title: "Edge and empty states",
        note: "Empty onboarding, offline drill fallbacks, and progress reset warnings.",
        media: [img(`${LU}/langlang-edge-empty.png`)],
      },
    ],
  },
  {
    type: "project",
    id: "indovance",
    eyebrow: "Design assignment",
    meta: {
      title: "The Markup, a newsletter for Indovance",
      subtitle: "A monthly email for architecture and engineering firms, built like a drawing set.",
      intro:
        "Indovance supplies drafting and BIM teams to AEC firms. The brief was a newsletter that gets those firms to book a call. I built it around the problems they already talk about, gave it the look of a sheet set, and kept the email a 600px table build so it renders in Outlook and Gmail. The motion lives in a web edition behind “View in browser”: page turns, quiet sounds and numbers that roll into place.",
      role: "UI/UX designer, solo",
      type: "Email newsletter and web edition",
      industry: "AEC outsourcing",
      timeline: "Nov 2026",
      platforms: "Email (desktop, mobile, images off) and web",
      accentColor: "#c8202d",
    },
    primary: { text: "Open the flipbook", href: `${IV}/flipbook.html` },
    cover: img(`${IV}/card.webp`),
    coverRatio: 4 / 3,
    chapters: [
      {
        title: "A cover that reads like a title sheet",
        note: "The issue opens like a drawing set: a sheet index, a title block with client, project and sheet number, and a single headline about the reader's problem, not the vendor.",
        media: [img(`${IV}/cover.webp`, "Cover: “Fewer hands. Same deadlines.” with the sheet index and title block.")],
      },
      {
        title: "Hero and contents",
        note: "One call to action, repeated twice in the whole email. Proof sits right under the button: team size, years in AEC, and an NDA before any files change hands.",
        media: [img(`${IV}/contents.webp`, "Contents page and sheet A-01, the hero with the discovery call.")],
      },
      {
        title: "Problems first, services second",
        note: "Three things firms say every week, each backed by a sourced industry number and answered with what actually helps. A field note shows one real turnaround before any list of services.",
        media: [img(`${IV}/problems.webp`, "Sheets A-02 and A-03: the problems, the field note and the disciplines.")],
      },
      {
        title: "Proof and the one action",
        note: "A blog link, three company numbers, a client quote, then the same call to action on a dark band, so a skimmer lands on it whichever section they stop at.",
        media: [img(`${IV}/proof.webp`, "Sheets A-04 and A-05: proof, the closing call to action and the footer.")],
      },
      {
        title: "Web edition",
        note: "The email stays plain so it survives Outlook. The flipbook carries the craft: page turns with arrow keys or swipe, synthesised interface sounds with a mute, and counters that roll into place when a page opens.",
        media: [img(`${IV}/files.webp`, "The back cover links every file in the submission.")],
      },
    ],
  },
];

const films: FilmItem[] = aiExperiments
  .filter((e) => e.video)
  .map((e, i) => ({
    type: "film",
    id: `film-${i}`,
    title: e.title,
    label: e.kind,
    video: e.video!,
    poster: e.image,
    // Golden Deer's card ratio is widened for the home reel; use the true source shape here.
    ratio: e.video!.includes("golden-deer") ? 9 / 16 : e.ratio,
  }));

/* Mixed so the columns alternate between projects and films. */
export const playItems: PlayItem[] = [films[0], projects[0], films[1], films[2], projects[1], films[3], films[4], projects[2], projects[3], films[5]].filter(
  Boolean
) as PlayItem[];
