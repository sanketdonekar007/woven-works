import { aiExperiments } from "@/data/aiExperiments";

/* Playground wall for /v2/playground. Each card is one themed set of screens;
   clicking it opens that set as a scrolling gallery. CheckAlt and AccuRest are
   private case studies, so none of their screens appear here. */

export type Media = { src: string; kind: "image" | "video"; poster?: string };
export type PlayItem = {
  id: string;
  title: string;
  cover: Media;
  gallery: Media[];
  caseStudy?: string; // slug of the case study the set comes from
};

const img = (src: string): Media => ({ src, kind: "image" });
const vid = (src: string, poster?: string): Media => ({ src, kind: "video", poster });
const set = (dir: string, names: string[], ext = "webp") => names.map((n) => img(`${dir}/${n}.${ext}`));

const TA = "/talentaxis";
const VS = "/vstate";
const MC = "/manas";
const SH = "/lovable-uploads/snackhack";
const FN = "/finance";
const LU = "/lovable-uploads";

const work: PlayItem[] = [
  {
    id: "ta-ai",
    title: "TalentAxis · AI matching",
    caseStudy: "talentaxis",
    cover: img(`${TA}/ai-evidence.webp`),
    gallery: set(TA, ["ai-evidence", "ai-jd-chat", "admin-overview", "admin-tenants"]),
  },
  {
    id: "vs-client",
    title: "vState · Client portal",
    caseStudy: "vstatecompliance",
    cover: img(`${VS}/client-dashboard.webp`),
    gallery: set(VS, ["client-dashboard", "client-form-entity", "client-form-review", "client-order-detail", "client-query", "client-mobile"]),
  },
  {
    id: "mc-scribe",
    title: "Manas Clinic · Marathi AI scribe",
    caseStudy: "manasclinic",
    cover: img(`${MC}/scribe-listening.webp`),
    gallery: set(MC, ["scribe-consent", "scribe-listening", "scribe-transcript", "scribe-note", "scribe-review", "scribe-source", "scribe-safety", "scribe-dialog"]),
  },
  {
    id: "sh-scan",
    title: "SnackHack · Scan and verdict",
    caseStudy: "snackhack",
    cover: img(`${SH}/scan-and-verdict.webp`),
    gallery: set(SH, ["hero", "scan-and-verdict", "result-options", "result-versions", "add-a-snack", "account-and-nav", "onboarding"]),
  },
  {
    id: "bp-screens",
    title: "Bajaj Pay · Bill payment screens",
    caseStudy: "bajajpay",
    cover: img(`${FN}/cover-phones.webp`),
    gallery: [img(`${FN}/cover-phones.webp`), ...set(FN, ["s-home-due", "s-bill-details", "s-payment", "s-success-keep", "s-reminder", "s-autopay-offer", "s-autopay-on", "s-failed", "s-not-out"], "png")],
  },
  {
    id: "rb-site",
    title: "RedBeryl · Website redesign",
    caseStudy: "redberylwebsite",
    cover: img("/redberyl/new-homepage.png"),
    gallery: [
      img("/redberyl/new-homepage.png"),
      vid("/redberyl/website-walkthrough-final.webm", "/redberyl/website-walkthrough-final-poster.png"),
      img("/redberyl/old-homepage.png"),
    ],
  },
  {
    id: "ta-booking",
    title: "TalentAxis · Interview booking",
    caseStudy: "talentaxis",
    cover: img(`${TA}/cand-booking.webp`),
    gallery: set(TA, ["cand-home", "cand-booking", "cand-booked", "calendar-week"]),
  },
  {
    id: "mc-day",
    title: "Manas Clinic · The doctor's day",
    caseStudy: "manasclinic",
    cover: img(`${MC}/myday.webp`),
    gallery: set(MC, ["myday", "queue", "session", "record", "rx", "alert", "safety", "closevisit", "between", "phq"]),
  },
  {
    id: "lt-onboarding",
    title: "Locate Tutors · Onboarding",
    caseStudy: "tutoronboarding",
    cover: img(`${LU}/locate-tutor-intro-optimized.jpg`),
    gallery: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => img(`${LU}/tutor-onboarding-step${n}.png`)),
  },
  {
    id: "vs-boards",
    title: "vState · Service design boards",
    caseStudy: "vstatecompliance",
    cover: img(`${LU}/vstate-after-board.png`),
    gallery: set(LU, ["vstate-before-board", "vstate-after-board", "vstate-blueprint-board", "vstate-journey-board", "vstate-roles-board", "vstate-affinity-board", "vstate-design-system-board"], "png"),
  },
  {
    id: "ll",
    title: "LangLang · Language learning",
    caseStudy: "langlang",
    cover: img(`${LU}/langlang.png`),
    gallery: [img(`${LU}/langlang-header.png`), img(`${LU}/lang-ui.gif`), img(`${LU}/lang-onboarding.gif`), img(`${LU}/langlang.png`), img(`${LU}/ia-lang.png`), img(`${LU}/userflow-lang.png`), img(`${LU}/langlang-edge-empty.png`)],
  },
  {
    id: "ta-states",
    title: "TalentAxis · Empty and edge states",
    caseStudy: "talentaxis",
    cover: img(`${TA}/state-allclear.webp`),
    gallery: set(TA, ["state-allclear", "state-interviewer", "state-loading", "state-offline", "state-setup", "state-trial"]),
  },
  {
    id: "vs-provider",
    title: "vState · Provider workspace",
    caseStudy: "vstatecompliance",
    cover: img(`${VS}/provider-dashboard.webp`),
    gallery: set(VS, ["provider-dashboard", "provider-queue", "provider-workspace", "provider-approvals", "provider-company", "provider-notifications"]),
  },
  {
    id: "mc-front",
    title: "Manas Clinic · Reception and store",
    caseStudy: "manasclinic",
    cover: img(`${MC}/reception.webp`),
    gallery: set(MC, ["reception", "checkin", "store", "dispense", "stock", "meds", "endofday"]),
  },
  {
    id: "wa",
    title: "WhatsApp · Voice NLP concept",
    caseStudy: "whatsapp",
    cover: img(`${LU}/whatsapp-feature.jpg`),
    gallery: [img(`${LU}/whatsapp-header.jpg`), img(`${LU}/whatsapp-feature.jpg`), vid(`${LU}/whatsapp-mp4.mp4`), img(`${LU}/whatsapp-edge-error.png`)],
  },
  {
    id: "sh-process",
    title: "SnackHack · Wireframes to final",
    caseStudy: "snackhack",
    cover: img(`${SH}/original-and-final.webp`),
    gallery: set(SH, ["wireframes-scan", "wireframes-result", "colour-directions", "original-and-final", "edge-states"]),
  },
  {
    id: "lt-trust",
    title: "Locate Tutors · Résumé import and pricing",
    caseStudy: "tutoronboarding",
    cover: img(`${LU}/tutor-resume-import.png`),
    gallery: set(LU, ["tutor-resume-import", "tutor-resume-review", "tutor-pricing-guidance", "tutor-confidence-layer", "tutor-review-submit"], "png"),
  },
  {
    id: "mc-mobile",
    title: "Manas Clinic · Mobile",
    caseStudy: "manasclinic",
    cover: img(`${MC}/m-today.webp`),
    gallery: set(MC, ["m-today", "m-checkin", "m-call", "m-sign", "m-endofday"]),
  },
  {
    id: "bp-process",
    title: "Bajaj Pay · Research to visual design",
    caseStudy: "bajajpay",
    cover: img(`${FN}/flow.png`),
    gallery: set(FN, ["problem", "research", "audit", "flow", "wireframes", "foundations", "visual-design", "supporting-states", "before-after", "metrics"], "png"),
  },
  {
    id: "rb-nav",
    title: "RedBeryl · Navigation prototype",
    caseStudy: "redberylwebsite",
    cover: img("/redberyl/navigation-prototype-final-poster.png"),
    gallery: [vid("/redberyl/navigation-prototype-final.webm", "/redberyl/navigation-prototype-final-poster.png")],
  },
];

const films: PlayItem[] = aiExperiments
  .filter((e) => e.video)
  .map((e, i) => ({
    id: `ai-${i}`,
    title: `${e.title} · ${e.kind}`,
    cover: vid(e.video!, e.image),
    gallery: [vid(e.video!, e.image)],
  }));

/* Interleave the AI films through the wall so the columns stay mixed. */
export const playItems: PlayItem[] = (() => {
  const out: PlayItem[] = [];
  const step = Math.ceil(work.length / films.length);
  work.forEach((item, i) => {
    out.push(item);
    if (i % step === step - 1 && films[Math.floor(i / step)]) out.push(films[Math.floor(i / step)]);
  });
  films.slice(Math.ceil(work.length / step)).forEach((f) => out.push(f));
  return out;
})();
