import { aiExperiments } from "@/data/aiExperiments";

/* Playground wall for /v2/playground: side projects and AI films.
   A project opens as a scrolling write-up (details come from its case study
   in data/projects.ts); a film opens in a player. */

export type Media = { src: string; kind: "image" | "video"; poster?: string; caption?: string };

export type Chapter = {
  title: string;
  note: string; // one or two lines on what the frames below show
  media: Media[];
  layout?: "phones" | "tall"; // phones: small, side by side; tall: long frames at reading width
};

/* A clickable prototype shown in the modal's "Try it" section.
   figma: a figma.com/proto link, embedded through Figma's player (the file must be viewable by link).
   html: a page self-hosted under public/. */
export type Prototype = {
  label: string;
  kind: "figma" | "html";
  url: string;
  device: "desktop" | "mobile"; // sets the frame shape
  fitWidth?: boolean; // long scrolling pages: fill the width and scroll, instead of shrinking the whole page to fit
};

export type Interactive = { note: string; flows: Prototype[] };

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
  coverZoom?: number; // scales the cover inside its card, around coverFocus
  chapters: Chapter[];
  interactive?: Interactive; // clickable prototype, shown after the chapters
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
const GE = "/playground/gradient-eye";
const TB = "/playground/travel";
const TB_PROTO = "https://www.figma.com/proto/kNafPac6hC64oz8k7HV5Js/Travel-Booking-App";
const GH = "/playground/ghitha";
const GH_PROTO = "https://www.figma.com/proto/FL6LfrggZfo1o1Xp34cvtB/Ghitha";
const AV = "/playground/avinya";
const AV_PROTO = "https://www.figma.com/proto/BFvCXzARjWgJ5W8E1VUn2q/New-Design-Avinya";
const SC = "/playground/softc";

const projects: ProjectItem[] = [
  {
    type: "project",
    id: "bajajpay",
    slug: "bajajpay",
    cover: img(`${FN}/cover-phones.webp`),
    coverRatio: 4 / 3,
    coverFocus: "50% 38%",
    coverZoom: 1.04,
    interactive: {
      note: "Pay a bill end to end, keep it for next month, then branch into the failed payment and bill-not-out-yet states.",
      flows: [
        { label: "First payment, then the habit", kind: "figma", url: "https://www.figma.com/proto/v6nRT70XoidMNHfU3xHsE9/Finance?node-id=56-449&page-id=56%3A448&starting-point-node-id=56%3A449", device: "mobile" },
        { label: "Failed payment", kind: "figma", url: "https://www.figma.com/proto/v6nRT70XoidMNHfU3xHsE9/Finance?node-id=56-812&page-id=56%3A448&starting-point-node-id=56%3A812", device: "mobile" },
        { label: "Bill not out yet", kind: "figma", url: "https://www.figma.com/proto/v6nRT70XoidMNHfU3xHsE9/Finance?node-id=56-874&page-id=56%3A448&starting-point-node-id=56%3A874", device: "mobile" },
      ],
    },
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
    coverRatio: 16 / 9, // the whole artwork fits; the zoom trims the empty green margins
    coverZoom: 1.06,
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
    interactive: {
      note: "Go through onboarding, then one of the contextual learning loops.",
      flows: [
        {
          label: "Onboarding and lessons",
          kind: "figma",
          url: "https://www.figma.com/proto/fRknjvjk4azBRZy62ZKH4n/LangLang---Language-Learning-App?node-id=1-429&starting-point-node-id=1%3A429",
          device: "mobile",
        },
      ],
    },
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
    interactive: {
      note: "Turn the pages of the issue as it was presented. Option B is one click away in the top bar.",
      flows: [
        { label: "Flipbook", kind: "html", url: `${IV}/flipbook.html`, device: "desktop" },
      ],
    },
    chapters: [
      {
        title: "Finding the angle",
        note: "Before any layout, I tried several ways into the issue and kept the one that opens on the reader's problem: fewer people, the same deadlines.",
        media: [img(`${IV}/explore.webp`, "Content exploration: subject lines, hooks and section order.")],
      },
      {
        title: "Option A, the editorial issue",
        note: "Built like a drawing set for the people who do the drawings. A title block and sheet index tell you in three seconds who it's for; every section after that is a label, one bold line and at most three lines of copy.",
        layout: "tall",
        media: [img(`${IV}/a-desktop.webp`, "Option A on desktop, 600px wide. The call button appears twice, in the hero and the closing band.")],
      },
      {
        title: "Option B, for the partner",
        note: "Same brand, different reader. B is loud on purpose for the partner who decides whether to outsource: near-black base, Indovance red in big blocks, uppercase headlines. No gradients or angled shapes, since Outlook can't render them.",
        layout: "tall",
        media: [img(`${IV}/b-desktop.webp`, "Option B on desktop, written to be split-tested against A.")],
      },
      {
        title: "Why it reads the way it does",
        note: "A one-page note that answers the brief's seven questions in the order a reader meets the email: the inbox, the first scroll, the ask, then the build, edge cases, a UK version and how to measure it.",
        media: [img(`${IV}/rationale.webp`, "Rationale, one A4 page.")],
      },
      {
        title: "Built for Outlook and Zoho",
        note: "A 600px table layout with inline styles and a VML button fallback, cut into eleven blocks that map one-to-one to saved blocks in Zoho Campaigns, so next month's issue is a copy swap, not a rebuild.",
        media: [img(`${IV}/build.webp`, "Build notes for Outlook and Zoho.")],
      },
      {
        title: "The web edition",
        note: "The email stays plain so it survives Outlook. The flipbook behind “View in browser” carries the craft: page turns by arrow key or swipe, quiet synthesised sounds with a mute, and numbers that roll into place.",
        media: [
          img(`${IV}/cover.webp`, "The cover, laid out like a title sheet."),
          img(`${IV}/problems.webp`, "Problems first, with sourced numbers, then a field note and the services."),
        ],
      },
    ],
  },
  {
    type: "project",
    id: "gradient-eye",
    eyebrow: "Design assignment",
    meta: {
      title: "Gradient Eye, one brief in three directions",
      subtitle: "A D2C fashion home page designed for three different shoppers.",
      intro:
        "The brief covered the category, product and review sections of a fashion store's home page. I took it three ways, each for a different kind of shopper and each with its own type, colour and motion, in desktop and mobile, with a prototype for every flow. Brands, prices and reviews are sample content, and the photos are AI-generated.",
      role: "UI/UX designer, solo",
      type: "E-commerce home page, three options",
      industry: "D2C fashion",
      platforms: "Desktop 1440 and mobile 390",
      accentColor: "#5b2a4a",
    },
    cover: img(`${GE}/patakha.webp`),
    coverRatio: 4 / 3,
    coverFocus: "50% 0%",
    interactive: {
      note: "Each direction has its own clickable flow on desktop and mobile, through the category, product and review sections.",
      flows: [
        { label: "Sohra, desktop", kind: "figma", url: "https://www.figma.com/proto/g9bpb3L1vEgyDw6z1W4ExE/Gradient-Eye-Assignment?node-id=39-377&starting-point-node-id=39%3A377", device: "desktop", fitWidth: true },
        { label: "Sohra, mobile", kind: "figma", url: "https://www.figma.com/proto/g9bpb3L1vEgyDw6z1W4ExE/Gradient-Eye-Assignment?node-id=39-700&starting-point-node-id=39%3A700", device: "mobile", fitWidth: true },
        { label: "Patakha, desktop", kind: "figma", url: "https://www.figma.com/proto/g9bpb3L1vEgyDw6z1W4ExE/Gradient-Eye-Assignment?node-id=49-2633&starting-point-node-id=49%3A2633", device: "desktop", fitWidth: true },
        { label: "Patakha, mobile", kind: "figma", url: "https://www.figma.com/proto/g9bpb3L1vEgyDw6z1W4ExE/Gradient-Eye-Assignment?node-id=49-3033&starting-point-node-id=49%3A3033", device: "mobile", fitWidth: true },
        { label: "Saanjh, desktop", kind: "figma", url: "https://www.figma.com/proto/g9bpb3L1vEgyDw6z1W4ExE/Gradient-Eye-Assignment?node-id=52-3135&starting-point-node-id=52%3A3135", device: "desktop", fitWidth: true },
        { label: "Saanjh, mobile", kind: "figma", url: "https://www.figma.com/proto/g9bpb3L1vEgyDw6z1W4ExE/Gradient-Eye-Assignment?node-id=52-3591&starting-point-node-id=52%3A3591", device: "mobile", fitWidth: true },
      ],
    },
    chapters: [
      {
        title: "Sohra, quiet everyday wear",
        note: "Three shoppers, three directions, and the sections stay the same in each. For Sohra, categories hang from a clothes rail, and the one you point at opens up. Reviews open the same way, and sizes appear when you hover a product.",
        media: [
          img(`${GE}/sohra.webp`, "Sohra home page on desktop."),
          img(`${GE}/rail.webp`, "The category rail in its states."),
        ],
      },
      {
        title: "Patakha, loud streetwear",
        note: "Cards lift off a hard shadow. Add to bag splits into sizes, fills, then confirms. Reviews are a deck you fling through, a ticker runs and the sale burst spins.",
        media: [
          img(`${GE}/patakha.webp`, "Patakha home page on desktop."),
          img(`${GE}/deck.webp`, "The review deck, card by card."),
        ],
      },
      {
        title: "Saanjh, festive Indian wear",
        note: "Categories form a palace façade of arches under a marigold toran that sways. The bag button shrinks to a spinner, then opens to confirm, and reviews advance as each progress bar fills.",
        media: [
          img(`${GE}/saanjh.webp`, "Saanjh home page on desktop."),
          img(`${GE}/arches.webp`, "Reviews framed in arches."),
        ],
      },
      {
        title: "On mobile",
        note: "Hover becomes tap. On Saanjh the bag button offers the size from the shopper's last order, and anyone new picks a size first.",
        layout: "phones",
        media: [img(`${GE}/size.webp`, "Size picker on mobile")],
      },
    ],
  },
  {
    type: "project",
    id: "redberylwebsite",
    slug: "redberylwebsite",
    eyebrow: "Website redesign",
    cover: img("/redberyl/new-homepage.png"),
    coverRatio: 16 / 10,
    coverFocus: "50% 0%",
    chapters: [
      {
        title: "Where it started",
        note: "The old site read like a catalogue of IT services. Seven owned products sat inside a carousel, one offer at a time.",
        media: [img("/redberyl/old-homepage.png", "The previous homepage.")],
      },
      {
        title: "A product-led homepage",
        note: "The seven products now show up as one connected ecosystem, each with plain-language value and a direct path to a demo.",
        media: [img("/redberyl/new-homepage.png", "The redesigned homepage.")],
      },
      {
        title: "Navigation that scales",
        note: "Mega-menus for Products, Services, Industries, AI Solutions and Company, with a short description beside every destination so visitors recognise it before they click.",
        media: [{ src: "/redberyl/navigation-prototype-final.webm", kind: "video", poster: "/redberyl/navigation-prototype-final-poster.png" }],
      },
      {
        title: "The site, end to end",
        note: "A walkthrough of the built site: from the product overview through to capability maps, case studies and contact.",
        media: [{ src: "/redberyl/website-walkthrough-final.webm", kind: "video", poster: "/redberyl/website-walkthrough-final-poster.png" }],
      },
    ],
  },
  {
    type: "project",
    id: "travel-booking",
    eyebrow: "App concept",
    meta: {
      title: "Travel Booking App, hotels, flights and cabs in one place",
      subtitle: "One app to search, compare and book a trip, built around a single home screen.",
      intro:
        "Travellers jump between apps to compare flights, hotels and cabs, and most of those apps show everything at once. This concept puts the four categories behind one home screen, keeps each booking form short, and lets the details of a trip sit on one page that ends in a swipe to book.",
      type: "Mobile app concept",
      industry: "Travel",
      platforms: "iOS, 393 × 852",
      accentColor: "#2741ff",
    },
    cover: img(`${TB}/cover.webp`),
    coverRatio: 4 / 3,
    interactive: {
      note: "Tap through it: categories slide in from the right, Filter rises as a sheet, the trip type pill slides between options, the swap button turns, and the trip page ends in a swipe to book.",
      flows: [
        { label: "Browse from home", kind: "figma", url: `${TB_PROTO}?node-id=1-144&starting-point-node-id=1%3A144`, device: "mobile" },
        { label: "Search a flight", kind: "figma", url: `${TB_PROTO}?node-id=1-473&starting-point-node-id=1%3A473`, device: "mobile" },
        { label: "Swipe to book", kind: "figma", url: `${TB_PROTO}?node-id=1-367&starting-point-node-id=1%3A367`, device: "mobile" },
      ],
    },
    chapters: [
      {
        title: "The problem",
        note: "Booking a trip means comparing flights, hotels and cabs across several apps, each showing too much at once. None of the three apps compared offered a personalised experience or a clean, simple interface.",
        media: [img(`${TB}/problem.webp`), img(`${TB}/research.webp`, "Skyscanner, MakeMyTrip and Booking.com, compared feature by feature.")],
      },
      {
        title: "Who it's for",
        note: "Two personas from the research: a budget-conscious student who backpacks with friends, and a young professional who travels for work and short breaks. Both lose time comparing across apps and want prices without hidden charges.",
        media: [img(`${TB}/persona.webp`)],
      },
      {
        title: "Structure and sketches",
        note: "Home branches into Hotel, Flight, Travel and Cabs, with one shared filter. Paper sketches settled the layout of each screen before any UI.",
        media: [img(`${TB}/ia.webp`, "Information architecture and user flow."), img(`${TB}/lofi.webp`, "Low-fidelity sketches.")],
      },
      {
        title: "Key screens",
        note: "Home, the four booking forms, the shared filter and the trip page. The bottom bar stays in place as each screen scrolls.",
        layout: "phones",
        media: [
          img(`${TB}/s-home.webp`, "Home"),
          img(`${TB}/s-hotel.webp`, "Hotel"),
          img(`${TB}/s-flight.webp`, "Flight"),
          img(`${TB}/s-cab.webp`, "Cab"),
          img(`${TB}/s-travel.webp`, "Travel"),
          img(`${TB}/s-filter.webp`, "Filter"),
          img(`${TB}/s-detail.webp`, "Trip details"),
        ],
      },
      {
        title: "Motion and micro-interactions",
        note: "Every state change is animated rather than cut. Filter chips and category tiles respond in under 0.2s, the trip type pill slides between options, the swap button turns half a circle, and swipe to book drags, checks and settles in three visible steps.",
        media: [img(`${TB}/interactions.webp`, "The interactive components and their states.")],
      },
      {
        title: "Style guide",
        note: "One primary blue (#2741FF) with a grey secondary, Poppins in four weights on a seven-step type scale, line icons for actions and 3D icons for the categories.",
        media: [img(`${TB}/style.webp`)],
      },
    ],
  },
  {
    type: "project",
    id: "ghitha",
    eyebrow: "Website redesign",
    meta: {
      title: "Ghitha, a new homepage in three directions",
      subtitle: "A food and agriculture holding company, told through its businesses.",
      intro:
        "Ghitha Holding is an investment holding company in Abu Dhabi and a subsidiary of International Holding Company. Its companies work across dairy, poultry, fish, agriculture, food commodities, edible oils, trading and distribution. The new design takes the homepage three ways, each opening on the business lines before the company story, services, partners and news.",
      type: "Corporate website, homepage directions",
      industry: "Food and agriculture",
      platforms: "Desktop 1920",
      accentColor: "#c9a227",
      links: [{ text: "See the current site", url: "https://ghitha.com/" }],
    },
    cover: img(`${GH}/cover.webp`),
    coverRatio: 16 / 9,
    interactive: {
      note: "Click through each direction as a Figma prototype. The pages are long, so scroll inside the frame.",
      flows: [
        { label: "Direction one", kind: "figma", url: `${GH_PROTO}?node-id=360-96&starting-point-node-id=360%3A96`, device: "desktop", fitWidth: true },
        { label: "Direction two", kind: "figma", url: `${GH_PROTO}?node-id=155-1140&starting-point-node-id=155%3A1140`, device: "desktop", fitWidth: true },
        { label: "Direction three", kind: "figma", url: `${GH_PROTO}?node-id=451-11626&starting-point-node-id=451%3A11626`, device: "desktop", fitWidth: true },
      ],
    },
    chapters: [
      {
        title: "Direction one, a slider for each business",
        note: "A full-screen hero cycles through the business lines under a curved, numbered control. Below it: the company story, services in an expanding card, partners, and news.",
        layout: "tall",
        media: [img(`${GH}/dir1.webp`, "Direction one, full homepage.")],
      },
      {
        title: "Direction two, five businesses at once",
        note: "The hero splits into five panels, Agriculture, Fish, Dairy, Food Commodities and Trading, so every line of business is visible on arrival. The rest of the page sits on darker photography.",
        layout: "tall",
        media: [img(`${GH}/dir2.webp`, "Direction two, full homepage.")],
      },
      {
        title: "Direction three, light and editorial",
        note: "A lighter page with a short headline on aerial farmland, a row of key figures under the company introduction, and services and news set as cards.",
        layout: "tall",
        media: [img(`${GH}/dir3.webp`, "Direction three, full homepage.")],
      },
      {
        title: "Hero slides",
        note: "Each business gets its own full-width slide, written as one line about what it does.",
        media: [img(`${GH}/hero-agri.webp`, "Agriculture."), img(`${GH}/hero-dairy.webp`, "Dairy."), img(`${GH}/hero-2.webp`)],
      },
    ],
  },
  {
    type: "project",
    id: "avinya",
    eyebrow: "Website design",
    meta: {
      title: "Avinya Global Technology, website",
      subtitle: "Products, services and industries for a digital transformation company.",
      intro:
        "Avinya helps organisations build, modernise and scale digital ecosystems through AI-powered solutions, cloud technologies, enterprise accelerators and product engineering. The site leads with its own products, then guides visitors to the right service with three short questions, and backs it up with case studies, client stories and pages for each service, product and industry.",
      type: "Corporate website",
      industry: "Technology services",
      platforms: "Desktop 1440 and mobile",
      accentColor: "#0b1f4d",
      links: [{ text: "Visit avinyaglobaltech.com", url: "https://avinyaglobaltech.com/" }],
    },
    cover: img(`${AV}/cover.webp`),
    coverRatio: 16 / 10,
    coverFocus: "50% 0%",
    interactive: {
      note: "The homepage as a Figma prototype: open the products in the hero, answer the three questions, and scroll the services. The page is long, so scroll inside the frame.",
      flows: [
        { label: "Homepage", kind: "figma", url: `${AV_PROTO}?node-id=621-10702&starting-point-node-id=621%3A10702`, device: "desktop", fitWidth: true },
      ],
    },
    chapters: [
      {
        title: "A product-led homepage",
        note: "The hero is an accordion of Avinya's products, one open at a time. Three questions, about the product's stage, the business need and any requirements, point visitors to a service, followed by services, AI capabilities, process, case studies and industries.",
        layout: "tall",
        media: [img(`${AV}/home.webp`, "The homepage, desktop.")],
      },
      {
        title: "One template for every service",
        note: "Each service page opens with a dark hero, lists what's included, sets out principles and a step-by-step framework, then shows industry use cases before the call to action.",
        layout: "tall",
        media: [img(`${AV}/service.webp`, "Cloud Solutions.")],
      },
      {
        title: "Product and industry pages",
        note: "Product pages explain the platform module by module, map the journey from data in to insight out, and close with FAQs. Industry pages set out what Avinya builds for that sector.",
        media: [img(`${AV}/product.webp`, "Data & Business Intelligence Platform."), img(`${AV}/industries.webp`, "Financial Software Development.")],
      },
      {
        title: "On a phone",
        note: "The product hero becomes a swipeable card, the three questions stack, and services and client stories move into carousels.",
        layout: "phones",
        media: [img(`${AV}/m-1.webp`), img(`${AV}/m-2.webp`), img(`${AV}/m-3.webp`)],
      },
    ],
  },
  {
    type: "project",
    id: "softc",
    eyebrow: "Website",
    meta: {
      title: "SOFTC, business first, technology that delivers",
      subtitle: "A business and technology consultancy: we advise, we transform, we implement.",
      intro:
        "SOFTC helps organisations transform operations, modernise technology and create measurable business change through strategy, consulting and implementation. The site is organised the way the firm works: six practices, a six-step approach from Understand to Improve, four industries, and case studies that each end in an outcome.",
      type: "Corporate website",
      industry: "Business and technology consulting",
      platforms: "Desktop and mobile",
      accentColor: "#d71920",
    },
    primary: { text: "Visit softc.com", href: "https://softc.com/" },
    cover: img(`${SC}/cover.webp`),
    coverRatio: 16 / 10,
    coverFocus: "50% 0%",
    chapters: [
      {
        title: "The homepage",
        note: "A hero slider sets out the offer, from business challenge to measurable change. Then the philosophy, the six practices, the approach in six steps, industries, outcomes, case studies and client logos.",
        layout: "tall",
        media: [img(`${SC}/home.webp`, "softc.com, desktop.")],
      },
      {
        title: "Case studies that end in a number",
        note: "Every case study follows one template: client and sector, the challenge, the approach, the outcome, and the practices that did the work. Here, sales order to purchase order automation for a Gulf distributor, with 80% fewer errors.",
        layout: "tall",
        media: [img(`${SC}/case-study.webp`, "Sales order to purchase order automation.")],
      },
      {
        title: "Industry pages",
        note: "Each industry page names the sector's common challenges, then groups how SOFTC helps into six areas. Food and Agri covers everything from yield prediction and traceability to procurement and ERP.",
        layout: "tall",
        media: [img(`${SC}/industry.webp`, "Food & Agri.")],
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
export const playItems: PlayItem[] = [
  films[0], projects[0], films[1], projects[5], films[2], projects[1], films[3], projects[8], projects[4], films[4],
  projects[7], projects[2], projects[6], projects[9], projects[3], films[5],
].filter(
  Boolean
) as PlayItem[];
