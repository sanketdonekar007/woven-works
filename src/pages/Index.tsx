
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AnimatedLink from "@/components/AnimatedLink";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AIPlayground } from "@/components/home/AIPlayground";
import { WhatIBring } from "@/components/home/WhatIBring";
import { TextReveal } from "@/components/TextReveal";
import { ExplorationsRow } from "@/components/home/ExplorationsRow";
import { HeroRotatingWord } from "@/components/home/HeroRotatingWord";
import { SectionHead } from "@/components/home/SectionHead";
import { WorkStack, type WorkProject } from "@/components/home/WorkStack";

const HERO_PHRASES = [
  "complex systems.",
  "enterprise workflows.",
  "compliance journeys.",
  "supply chains.",
];

/* ─── Data ───────────────────────────────────────────── */

const projects = [
  {
    slug: "talentaxis",
    big: true,
    question: "What in a recruiter's day can't wait?",
    stats: [{ value: "3", label: "Apps" }, { value: "51", label: "Flows" }, { value: "3", label: "Platforms" }],
    team: "Led design with a PM and the dev team",
    year: "2026",
    metric: "3 apps · ~750 screens · In development",
    title: "TalentAxis, Recruiter App",
    description:
      "I led design for the TalentAxis mobile apps: a recruiter app that sorts the day by what can't wait, AI matching you can question, and interviews candidates book themselves.",
    image: "/covers/talentaxis.webp",
    alt: "TalentAxis recruiter app screens",
    category: "HR Tech · AI · Mobile",
    featured: true,
  },
  {
    slug: "manasclinic",
    year: "2026",
    metric: "3 desks · 1 record · In development",
    title: "Manas Clinic, Psychiatry Practice System",
    description:
      "I designed the system for a one-doctor psychiatry clinic: reception, the doctor's room and the medical store work from one record, and each desk sees only its part.",
    image: "/covers/manas.webp",
    alt: "Manas Clinic doctor's day with a risk alert and a prescription",
    category: "HealthTech · Mental health · Web + Mobile",
    featured: true,
  },
  {
    slug: "tutoronboarding",
    year: "2025",
    metric: "8-step verification · Shipped",
    title: "Locate Tutors, Onboarding & Verification",
    description:
      "I designed an end-to-end tutor onboarding and credential verification experience, building marketplace trust through eight focused input steps and a clear success state.",
    image: "/lovable-uploads/locate-tutor-intro-optimized.jpg",
    alt: "Locate Tutors Onboarding Experience",
    category: "EdTech · Marketplace · Web",
    featured: true,
  },
  {
    slug: "vstatecompliance",
    big: true,
    question: "How do you stop clients calling just to ask where their filing is?",
    stats: [{ value: "45%", label: "Faster filing" }, { value: "70%", label: "Fewer status inquiries" }, { value: "4", label: "User roles" }],
    team: "End-to-end owner · Pilot release",
    year: "2024–25",
    metric: "45% faster filing cycles",
    title: "vState, Workflow Platform",
    description:
      "I led end-to-end service design for a multi-tenant compliance SaaS, from stakeholder research and service blueprints to high-fidelity flows that cut filing cycles by 45% and client status inquiries by 70% in pilot sessions.",
    image: "/lovable-uploads/filenow3.jpg",
    alt: "vState Compliance Workflow Platform",
    category: "B2B SaaS · Compliance",
    featured: true,
  },
  {
    slug: "snackhack",
    big: true,
    question: "Can a nutrition label make sense in the time it takes to pick a snack?",
    stats: [{ value: "92%", label: "First-scan success" }, { value: "33%", label: "Faster decisions" }, { value: "2×5", label: "Usability rounds" }],
    team: "Product design owner · US client",
    year: "2025",
    metric: "92% first-scan success",
    title: "Snack Hack, Decode Your Snacks",
    description:
      "I designed the scanner core, results flow, and onboarding for a HealthTech app. In usability testing, first-scan success reached 92% and scan-to-decision time improved by 33%.",
    image: "/lovable-uploads/snackhack/hero.webp",
    alt: "SnackHack, Decode Your Snacks",
    category: "HealthTech · Mobile",
    featured: true,
  },
  {
    slug: "redberylwebsite",
    year: "2026",
    metric: "7 products, one connected IA",
    title: "RedBeryl, Website Redesign",
    description:
      "I redesigned a growing technology company's website around seven products, AI capabilities, and scalable discovery—turning a flat service catalogue into a connected enterprise platform.",
    image: "/redberyl/new-homepage.png",
    alt: "RedBeryl website redesign",
    category: "B2B Technology · Website · AI",
    featured: true,
  },
  {
    slug: "checkalt",
    big: true,
    question: "What should an ops team watching money move see first?",
    stats: [{ value: "3", label: "Products" }, { value: "17", label: "Use cases" }, { value: "1", label: "Design system" }],
    team: "Owned all UX/UI · US payments client",
    year: "2026",
    metric: "AI prototype → 3 products, 1 system",
    title: "CheckAlt, Operations Platform",
    description:
      "I turned an AI-generated prototype into a governed operations platform for a US payments processor—building the design system first, then designing Nexus and ObservabilityOS on top of it.",
    image: "/covers/checkalt.webp",
    alt: "CheckAlt Nexus and ObservabilityOS",
    category: "FinTech · Enterprise SaaS · Design System",
    featured: true,
  },
  {
    slug: "accurest",
    big: true,
    question: "Why should creating one shipment take 45 minutes?",
    stats: [{ value: "45→8", label: "Minutes per shipment" }, { value: "n=6", label: "Usability test" }, { value: "5", label: "Stakeholder teams" }],
    team: "Owned the AccuShipments module",
    year: "2026",
    metric: "Shipment creation 45 → 8 min",
    title: "AccuRest, Supply Chain Platform",
    description:
      "I designed the operational nerve centre of an enterprise supply chain platform, reducing shipment creation from 45 to 8 minutes in usability testing (n=6) across five stakeholder groups.",
    image: "/covers/accurest.jpg",
    alt: "AccuRest Supply Chain Platform",
    category: "Enterprise SaaS · Supply Chain",
    featured: true,
  },
  /* {
    slug: "cricmetrix",
    title: "CricMetrix, Cricket Academy Platform",
    description:
      "AI-powered multi-tenant academy management for coaches, players, parents, and admins, replacing spreadsheets with an immersive training ecosystem across 4 role dashboards.",
    image: "/lovable-uploads/filenow3.jpg",
    alt: "CricMetrix Cricket Academy Platform",
    category: "Sports Tech · AI · SaaS",
  }, */
  {
    slug: "bajajpay",
    title: "Bajaj Pay, From One Payment to a Habit",
    description:
      "A design assignment on bill-payment retention: keep the biller at the moment of success, spend exactly one well-timed alert per cycle, and earn autopay instead of pushing it — all without new homepage space or extra notifications.",
    image: "/finance/cover-phones.webp",
    alt: "Bajaj Pay bill payments case study",
    category: "FinTech · Mobile · Assignment",
    featured: false,
  },
  {
    slug: "whatsapp",
    title: "WhatsApp, Voice NLP",
    description:
      "I designed a UX concept enhancing WhatsApp's voice messaging with AI-powered transcription, cutting time-to-detail from 90 seconds to 15 in concept testing across 5 rounds.",
    image: "/lovable-uploads/whatsapp-feature.jpg",
    alt: "WhatsApp Voice NLP Concept",
    category: "Concept · Social UX",
    featured: false,
  },
  {
    slug: "langlang",
    title: "LangLang, Language Learning App",
    description:
      "A concept exploring calmer language-learning habits, accessible onboarding, interactive exercises, and AI-guided recommendations.",
    image: "/lovable-uploads/langlang.png",
    alt: "LangLang Language Learning App",
    category: "EdTech · Mobile",
    featured: false,
  },
];

const skillChips = [
  { icon: "🔍", label: "User Research" },
  { icon: "🧪", label: "Usability Testing" },
  { icon: "🗺️", label: "Service Blueprinting" },
  { icon: "🏗️", label: "Design Systems & IA" },
  { icon: "✏️", label: "Wireframing & Prototyping" },
  { icon: "🎨", label: "High-Fidelity UI" },
  { icon: "👁️", label: "Visual Design" },
  { icon: "🖱️", label: "Interaction Design" },
  { icon: "🔀", label: "User Flows" },
  { icon: "🤝", label: "Stakeholder Facilitation" },
  { icon: "🧩", label: "Cross-functional Workshops" },
  { icon: "💻", label: "Dev Handoff" },
  { icon: "♿", label: "Accessibility (WCAG)" },
  { icon: "📱", label: "Responsive Design" },
  { icon: "🤖", label: "AI Tools in Design" },
];

const reviews = [
  {
    name: "Artee Kale",
    role: "Director · Digital Marketing Startup",
    text: "Sanket designed high-converting landing pages for our real estate campaigns that genuinely moved the needle. He understood the audience immediately and delivered pages that were both visually sharp and optimised to convert. Our lead quality improved significantly.",
    rating: 5,
    project: "Real estate landing pages",
    accent: "#FF5900",
    tint: "rgba(255, 89, 0, 0.14)",
  },
  {
    name: "Ravi Salunkhe",
    role: "CEO · KnackBe Tech",
    text: "We needed a mobile product for a large, diverse FMCG audience across Pune and Sanket nailed it. He balanced simplicity with depth, making the app accessible to a wide range of users without dumbing it down. Exactly what we were looking for.",
    rating: 5,
    project: "FMCG mobile app",
    accent: "#2563eb",
    tint: "rgba(37, 99, 235, 0.14)",
  },
  {
    name: "Santosh Narate",
    role: "Project Manager · RedBeryl Tech",
    text: "Sanket has worked across multiple products for us, spanning enterprise SaaS, consumer apps, and both local Pune and international clients. His ability to shift between complex B2B systems and consumer-facing products while maintaining quality is rare and invaluable.",
    rating: 5,
    project: "SaaS · Consumer apps",
    accent: "#7c3aed",
    tint: "rgba(124, 58, 237, 0.14)",
  },
  {
    name: "Gaurav Phadke",
    role: "Project Coordinator · SnackHack, US",
    text: "SnackHack needed to turn something genuinely confusing (nutrition labels) into something anyone could understand in seconds. Sanket cracked that. The scan flow, the results layout, the way alternatives are surfaced; it all felt obvious after he designed it, which is exactly the point. Great to work with across time zones too.",
    rating: 5,
    project: "SnackHack app",
    accent: "#0d9488",
    tint: "rgba(13, 148, 136, 0.14)",
  },
  {
    name: "Sunil R. Nair",
    role: "Co-Founder & CEO · SoftC, Dubai",
    text: "Building SoftC's digital identity meant communicating a complex enterprise AI proposition to a sophisticated, global audience. Sanket delivered. He grasped the positioning immediately and produced a website that carries the authority and clarity the brand demands. For someone who has built digital ecosystems across billion-dollar organisations, I know sharp, purposeful design when I see it.",
    rating: 5,
    project: "SoftC website",
    accent: "#d97706",
    tint: "rgba(217, 119, 6, 0.14)",
  },
];

// Cards keep the order of the projects list above.
const featuredProjects = projects.filter((project) => project.featured);
const bigProjects = featuredProjects.filter((p) => "big" in p && p.big) as WorkProject[];
const moreProjects = featuredProjects.filter((p) => !("big" in p && p.big)) as WorkProject[];
const explorations = projects.filter((project) => !project.featured);

/* ─── Page ───────────────────────────────────────────── */

const Index = () => {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Disable native scroll restoration so we control it ourselves
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = 'auto'; };
  }, []);

  // Restore scroll when coming back from a project/about page, otherwise go to top
  useEffect(() => {
    if (location.state?.restoreScroll) {
      const savedY = sessionStorage.getItem('homeScrollY');
      if (savedY) {
        const y = parseInt(savedY, 10);
        // Two rAFs to let layout settle before scrolling
        requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)));
        return;
      }
    }
    window.scrollTo(0, 0);
  }, []);

  // Save scroll position while browsing the home page
  useEffect(() => {
    const onScroll = () => {
      sessionStorage.setItem('homeScrollY', String(window.scrollY));
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hero glow leans gently toward the cursor (mouse/trackpad only)
  const heroRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hero = heroRef.current;
    const glow = glowRef.current;
    if (!hero || !glow) return;
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        glow.style.setProperty("--gx", `${(x * 0.3 * r.width).toFixed(1)}px`);
        glow.style.setProperty("--gy", `${(y * 0.3 * r.height).toFixed(1)}px`);
      });
    };
    const onLeave = () => {
      glow.style.setProperty("--gx", "0px");
      glow.style.setProperty("--gy", "0px");
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);


  return (
    <div className="portfolio-container">

      {/* ── Nav ─────────────────────────────────────── */}
      <header className={`header${scrolled ? " scrolled" : ""}`}>
        <div className="w-full max-w-[1200px] mx-auto flex justify-between items-center">
          <div className="logo">
            <Link to="/"><div className="logo-image" aria-label="SD" /></Link>
          </div>
          <nav className="navigation">
            <ul>
              <li><AnimatedLink href="#works">Works</AnimatedLink></li>
              <li><AnimatedLink to="/about">About</AnimatedLink></li>
              <li><AnimatedLink href="/Sanket_Donekar_UX_Designer_CV.pdf" target="_blank" rel="noopener noreferrer">Resume</AnimatedLink></li>
              <li><ThemeToggle /></li>
            </ul>
          </nav>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────── */}
      <section ref={heroRef} className="hero-section relative overflow-hidden" id="hero">

        {/* Background glow — drifts on its own and leans toward the cursor */}
        <div className="cinematic-bg absolute inset-0 z-0 pointer-events-none">
          <div ref={glowRef} className="hero-glow-follow">
            <div className="hero-glow" />
          </div>
          {/* Centred vignette */}
          <div className="absolute inset-0 z-[1]"
            style={{ background: "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(0,0,0,0.60) 0%, transparent 75%)" }} />
          {/* Overall dark overlay to improve text contrast */}
          <div className="absolute inset-0 z-[2] bg-black/45" />
          {/* Bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-48 z-10"
            style={{ background: "linear-gradient(to bottom, transparent, #000)" }} />
        </div>

        <div className="hero-content relative z-10 max-w-[1200px] mx-auto w-full flex flex-col items-center text-center">

          {/* Intro text: small intro pill → one display headline → lede → meta */}
          <div className="flex flex-col items-center gap-4 sm:gap-5 mb-10">
            <p style={{ "--d": 0 } as React.CSSProperties} className="hero-reveal inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full bg-white/[0.06] py-1 pl-1 pr-4 sm:pr-5 text-[13px] sm:text-[14px] font-medium leading-none text-white/65 shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_6px_16px_-10px_rgba(0,0,0,0.6)] backdrop-blur">
              <img
                src="/lovable-uploads/me.png"
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover"
                alt="Sanket Donekar"
              />
              <span>
                Hi, I'm Sanket<span className="hidden sm:inline">, a User Experience Designer</span>
              </span>
              <span aria-hidden className="mx-0.5 inline-block h-3.5 w-px bg-white/20" />
              <span className="font-semibold text-white/90">5+ years</span>
            </p>
            <h1 style={{ "--d": 1 } as React.CSSProperties} className="hero-reveal max-w-[1040px] text-[clamp(2.5rem,1.4rem+4.6vw,4.75rem)] font-semibold leading-[1] tracking-[-0.015em] text-white">
              Designing clarity into{" "}
              <HeroRotatingWord className="text-primary" words={HERO_PHRASES} />
            </h1>
            <p style={{ "--d": 2 } as React.CSSProperties} className="hero-reveal max-w-[620px] text-[clamp(1.0625rem,1rem+0.3vw,1.1875rem)] leading-[1.55] font-light text-white/60">
              B2B SaaS, service design, and scalable product experiences.
            </p>
          </div>

          {/* Social row — icon only */}
          <div style={{ "--d": 3 } as React.CSSProperties} className="hero-reveal flex items-center gap-5 mb-16">
            <a
              href="https://www.linkedin.com/in/sanketworks/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-white/60 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
            <span className="w-px h-4 bg-white/25" />
            <a
              href="mailto:sanket.donekar@gmail.com"
              aria-label="Email"
              className="text-white/60 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
            </a>
            <span className="w-px h-4 bg-white/25" />
            <a
              href="https://dribbble.com/sanket_works"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Dribbble"
              className="text-white/60 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"/></svg>
            </a>
          </div>

          {/* Scroll indicator */}
          <div style={{ "--d": 4 } as React.CSSProperties} className="hero-reveal flex items-center gap-3 opacity-65">
            <span className="text-[13px] font-medium tracking-[0.12em] uppercase text-white">Scroll down</span>
            <div className="flex items-center gap-1">
              <span className="block w-8 h-px bg-white/60" />
              <svg className="w-4 h-5 text-white animate-bounce" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth={1.2}>
                <rect x="1" y="1" width="14" height="18" rx="7" />
                <line x1="8" y1="5" x2="8" y2="8" strokeLinecap="round" />
              </svg>
              <span className="block w-8 h-px bg-white/60" />
            </div>
            <span className="text-[13px] font-medium tracking-[0.12em] uppercase text-white">to see projects</span>
          </div>

        </div>
      </section>

      {/* ── Selected work ────────────────────────────── */}
      <section id="works" className="theme-section relative pt-24 pb-28">
        <SectionHead
          eyebrow="Selected work"
          title="Work that shipped."
          intro="Each project started with a question nobody on the team could answer yet. Here is the question, the result and my part in it."
          className="px-6 mb-14 md:mb-20"
        />
        <WorkStack big={bigProjects} small={moreProjects} />
      </section>

      {/* ── Playground: AI experiments ───────────────── */}
      <section id="ai-experiments" className="theme-section relative overflow-hidden pt-28 pb-24 border-t border-white/10">
        <SectionHead
          eyebrow="Playground"
          title="Things I build to learn."
          intro="Experiments with Claude Code and other AI tools: prototypes, motion and ideas I build to explore what these tools can do."
          className="px-6"
        />
        <div className="mt-10">
          <AIPlayground />
        </div>
      </section>

      {/* ── Expertise ────────────────────────────────── */}
      <section className="theme-section pt-28 pb-20 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">

        <div className="mb-12 md:mb-16 text-center">
          <TextReveal
            as="h2"
            text="What I bring."
            className="text-[40px] md:text-[64px] lg:text-[80px] font-medium leading-none tracking-[-0.03em] text-white"
          />
        </div>

        <div className="mb-12">
          <WhatIBring />
        </div>

        {/* Skill chips — two-row horizontal carousel */}
        <div className="relative overflow-hidden -mx-6 lg:-mx-10 px-0">
          {/* Left fade */}
          <div className="carousel-edge carousel-edge-left pointer-events-none absolute left-0 top-0 h-full w-24 z-10" />
          {/* Right fade */}
          <div className="carousel-edge carousel-edge-right pointer-events-none absolute right-0 top-0 h-full w-24 z-10" />

          {/* Row 1 */}
          <div className="flex gap-2 mb-2 skill-row-1">
            {[...skillChips.slice(0, 8), ...skillChips.slice(0, 8)].map((chip, i) => (
              <span
                key={`r1-${i}`}
                className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/10 text-base font-light tracking-[-0.01em] text-white/40 whitespace-nowrap"
              >
                <span className="text-[16px] leading-none grayscale opacity-40">{chip.icon}</span>
                {chip.label}
              </span>
            ))}
          </div>

          {/* Row 2 — reversed direction */}
          <div className="flex gap-2 skill-row-2">
            {[...skillChips.slice(8), ...skillChips.slice(8)].map((chip, i) => (
              <span
                key={`r2-${i}`}
                className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/10 text-base font-light tracking-[-0.01em] text-white/40 whitespace-nowrap"
              >
                <span className="text-[16px] leading-none grayscale opacity-40">{chip.icon}</span>
                {chip.label}
              </span>
            ))}
          </div>
        </div>

        </div>
      </section>

      {/* ── Client Reviews ───────────────────────────── */}
      <section className="theme-section pt-28 pb-20 border-t border-white/10">

        {/* Header */}
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 mb-12">
          <SectionHead
            eyebrow="Kind words"
            title="What collaborators say."
            intro="Feedback from clients and teammates on product thinking, execution and working together."
          />
        </div>

        {/* Carousel — auto-scrolling marquee, pauses on hover */}
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
        <div className="relative overflow-hidden">
          <div className="carousel-edge carousel-edge-left pointer-events-none absolute inset-y-0 left-0 w-16 md:w-28 z-10" />
          <div className="carousel-edge carousel-edge-right pointer-events-none absolute inset-y-0 right-0 w-16 md:w-28 z-10" />

          {/* Duplicated track for seamless loop */}
          <div className="flex w-max reviews-track">
            {[...reviews, ...reviews].map((review, i) => (
              <article
                key={`${review.name}-${i}`}
                aria-hidden={i >= reviews.length || undefined}
                className="rv-card xp-card flex-shrink-0 mr-4 w-[320px] sm:w-[440px] md:w-[540px] flex flex-col rounded-[22px] border border-white/10 bg-[#0d0d0d] p-3 transition-[border-color,box-shadow] duration-300"
                style={{ "--xp-accent": review.accent, "--xp-tint": review.tint } as React.CSSProperties}
              >
                {/* Quote stage */}
                <div className="xp-card__stage relative flex flex-1 flex-col gap-3 overflow-hidden rounded-[14px] p-5 md:p-6">
                  <div className="flex items-center justify-between">
                    <span aria-hidden className="keep-color font-serif text-[56px] leading-[0.6] h-[26px]" style={{ color: review.accent }}>
                      &ldquo;
                    </span>
                    <div className="flex items-center gap-1" aria-label={`Rated ${review.rating} out of 5`}>
                      {Array.from({ length: review.rating }).map((_, s) => (
                        <svg key={s} aria-hidden className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className="rv-card__quote text-[16px] leading-[1.6em] font-light tracking-[-0.01em] text-white/60 transition-colors duration-300">
                    {review.text}
                  </p>
                </div>

                {/* Reviewer */}
                <div className="flex flex-col gap-2 px-2 pb-1 pt-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <h3 className="xp-card__title text-[18px] font-medium tracking-[-0.02em] text-white transition-colors duration-300">{review.name}</h3>
                    <p className="text-[14px] font-light tracking-[-0.01em] text-white/45">{review.role}</p>
                  </div>
                  <span className="xp-card__metric sm:shrink-0 sm:pb-0.5 sm:text-right text-[12px] uppercase tracking-[0.08em] text-white/35 transition-colors duration-300">{review.project}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
        </div>

      </section>

      {/* ── Sprints & concepts ───────────────────────── */}
      <section className="theme-section pt-28 pb-20 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
        <SectionHead
          eyebrow="Side projects"
          title="Short briefs, real constraints."
          intro="Concept sprints and assignments on retention, voice and learning habits, outside client work."
          align="left"
          className="mb-10"
        />
        <ExplorationsRow items={explorations} />
        </div>
      </section>

      {/* ── CTA / Footer ─────────────────────────────── */}
      <footer className="relative min-h-screen flex flex-col overflow-hidden border-t border-white/10">

        {/* Background glow */}
        <div className="cinematic-bg absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0" style={{ background: "radial-gradient(60% 55% at 50% 45%, hsl(var(--primary) / 0.10) 0%, transparent 70%)" }} />
          {/* Dark overlay so text stays readable */}
          <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.55)" }} />
        </div>

        {/* Center content */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 gap-8 py-24">

          {/* Available pill */}
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 text-base font-light tracking-[-0.01em] text-white/60">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Open to UX design opportunities
          </span>

          {/* Heading */}
          <h2 className="text-[22px] sm:text-[28px] md:text-[40px] lg:text-[48px] font-medium leading-[1.25] tracking-[-0.02em] text-white max-w-[720px]">
            Looking for a designer who can bring clarity to complex products?
          </h2>

          {/* CTA */}
          <a
            href="mailto:sanket.donekar@gmail.com"
            className="light-footer-cta relative overflow-hidden px-8 py-3.5 rounded-full border border-white/30 text-base font-medium tracking-[-0.01em] text-white hover:bg-white/8 transition-colors"
          >
            <span className="btn-shine pointer-events-none absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            Discuss a UX design role
          </a>

          {/* Social icons */}
          <div className="flex items-center gap-5 mt-2">
            <a href="https://www.linkedin.com/in/sanketworks/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-white/40 hover:text-white/70 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
            <span className="w-px h-4 bg-white/20" />
            <a href="mailto:sanket.donekar@gmail.com" aria-label="Email" className="text-white/40 hover:text-white/70 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
            </a>
            <span className="w-px h-4 bg-white/20" />
            <a href="https://dribbble.com/sanket_works" target="_blank" rel="noopener noreferrer" aria-label="Dribbble" className="text-white/40 hover:text-white/70 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"/></svg>
            </a>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="relative z-10 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-0 px-6 lg:px-10 py-5">
          <a href="mailto:sanket.donekar@gmail.com" className="text-[13px] font-light tracking-[-0.01em] text-white/35 hover:text-white/55 transition-colors lg:pr-5">
            sanket.donekar@gmail.com
          </a>
          <span className="hidden lg:block w-px h-3.5 bg-white/20 flex-shrink-0" />
          <span className="text-[13px] font-light tracking-[-0.01em] text-white/35 lg:px-5">
            © 2026 Sanket Donekar
          </span>
          <span className="hidden lg:block w-px h-3.5 bg-white/20 flex-shrink-0" />
          <a href="/Sanket_Donekar_UX_Designer_CV.pdf" target="_blank" rel="noopener noreferrer" className="text-[13px] font-light tracking-[-0.01em] text-white/35 hover:text-white/55 transition-colors lg:pl-5">
            Resume →
          </a>
        </div>
        </div>

      </footer>

    </div>
  );
};

export default Index;
