import { aiExperiments } from "@/data/aiExperiments";

/* Playground wall for /v2/playground: side projects and AI films.
   A project opens as a scrolling write-up (details come from its case study
   in data/projects.ts); a film opens in a player. */

export type Media = { src: string; kind: "image" | "video"; poster?: string };

export type ProjectItem = {
  type: "project";
  id: string;
  slug: string; // case study slug in data/projects.ts
  cover: Media;
  chapters: { title: string; media: Media[] }[];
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

const img = (src: string): Media => ({ src, kind: "image" });
const vid = (src: string, poster?: string): Media => ({ src, kind: "video", poster });
const FN = "/finance";
const LU = "/lovable-uploads";

const projects: ProjectItem[] = [
  {
    type: "project",
    id: "bajajpay",
    slug: "bajajpay",
    cover: img(`${FN}/cover-phones.webp`),
    chapters: [
      { title: "Problem and research", media: [img(`${FN}/problem.png`), img(`${FN}/research.png`), img(`${FN}/audit.png`)] },
      { title: "Flow and wireframes", media: [img(`${FN}/flow.png`), img(`${FN}/wireframes.png`)] },
      {
        title: "Screens",
        media: ["s-home-due", "s-bill-details", "s-payment", "s-success-keep", "s-reminder", "s-autopay-offer", "s-autopay-on", "s-failed", "s-not-out"].map((n) => img(`${FN}/${n}.png`)),
      },
      { title: "Visual system", media: [img(`${FN}/foundations.png`), img(`${FN}/visual-design.png`), img(`${FN}/supporting-states.png`)] },
      { title: "Before and after", media: [img(`${FN}/before-after.png`), img(`${FN}/metrics.png`)] },
    ],
  },
  {
    type: "project",
    id: "whatsapp",
    slug: "whatsapp",
    cover: img(`${LU}/whatsapp-feature.jpg`),
    chapters: [
      { title: "The concept", media: [img(`${LU}/whatsapp-header.jpg`), img(`${LU}/whatsapp-feature.jpg`)] },
      { title: "Prototype", media: [vid(`${LU}/whatsapp-mp4.mp4`)] },
      { title: "Edge and error states", media: [img(`${LU}/whatsapp-edge-error.png`)] },
    ],
  },
  {
    type: "project",
    id: "langlang",
    slug: "langlang",
    cover: img(`${LU}/langlang.png`),
    chapters: [
      { title: "The app", media: [img(`${LU}/langlang-header.png`), img(`${LU}/lang-ui.gif`), img(`${LU}/lang-onboarding.gif`), img(`${LU}/langlang.png`)] },
      { title: "Structure and flows", media: [img(`${LU}/ia-lang.png`), img(`${LU}/userflow-lang.png`), img(`${LU}/journey-lang.png`)] },
      { title: "Edge and empty states", media: [img(`${LU}/langlang-edge-empty.png`)] },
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
export const playItems: PlayItem[] = [films[0], projects[0], films[1], films[2], projects[1], films[3], films[4], projects[2], films[5]].filter(
  Boolean
) as PlayItem[];
