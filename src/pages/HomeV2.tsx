import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Lock, Play, X } from "lucide-react";
import { projects, reviews, skillChips } from "@/data/home";
import { projects as projectData } from "@/data/projects";
import { lockedProjects } from "@/data/lockedProjects";
import { PasswordProtectedProject } from "@/components/PasswordProtectedProject";
import { HeroRotatingWord } from "@/components/home/HeroRotatingWord";
import { Rise, useMediaQuery, useReducedMotion } from "@/components/home/shared";
import { V2Footer, V2Nav, EMAIL, RESUME, LINKEDIN, DRIBBBLE } from "@/components/v2/V2Chrome";
import "@/styles/home-v2.css";

/* Preview of the light home page at /v2. Content is reused from the current
   home page as-is; only the look and the way components are shown changes. */

const HERO_PHRASES = ["complex systems.", "enterprise workflows.", "compliance journeys.", "supply chains."];

type Project = (typeof projects)[number];

const isBig = (p: Project) => "big" in p && !!p.big;
const featured = projects.filter((p) => p.featured);
/* Same sequence as the current home page: the big case studies first, then the rest. */
const ordered = [...featured.filter(isBig), ...featured.filter((p) => !isBig(p))];

/* Placeholder until a 30–60s intro video is recorded: swap the file and title. */
const INTRO_VIDEO = { src: "/videos/vstate/order-process.mp4", title: "A quick look at how I work" };

/* Playground artwork: a stack of screens, front card in the middle. */
const STACK = {
  backTop: "/playground/golden-deer-poster.webp",
  middleTop: "/lovable-uploads/langlang.png",
  front: "/finance/cover-phones.webp",
  middleBottom: "/lovable-uploads/whatsapp-feature.jpg",
  backBottom: "/redberyl/new-homepage.png",
};

/* Hero collage: positions on one 1800 × 490 canvas, repeated twice for the drift. */
const TILES: { src: string; kind: "wide" | "tall"; x: number; y: number }[] = [
  { src: "/covers/talentaxis.webp", kind: "wide", x: 90, y: 300 },
  { src: "/lovable-uploads/filenow3.jpg", kind: "tall", x: 230, y: 24 },
  { src: "/covers/manas.webp", kind: "wide", x: 560, y: 120 },
  { src: "/lovable-uploads/snackhack/hero.webp", kind: "tall", x: 500, y: 400 },
  { src: "/redberyl/new-homepage.png", kind: "wide", x: 1010, y: 280 },
  { src: "/lovable-uploads/locate-tutor-intro-optimized.jpg", kind: "wide", x: 1250, y: -70 },
  { src: "/finance/cover-phones.webp", kind: "tall", x: 1540, y: 300 },
];

const meta = (slug: string) => {
  const data = projectData[slug];
  const locked = lockedProjects[slug];
  return {
    isLocked: (data?.isProtected ?? false) || !!locked,
    accent: data?.accentColor ?? locked?.accentColor ?? "#a94b30",
  };
};

const ProjectLink = ({ slug, locked, children }: { slug: string; locked: boolean; children: React.ReactNode }) =>
  locked ? (
    <PasswordProtectedProject to={`/projects/${slug}`} className="block">
      {children}
    </PasswordProtectedProject>
  ) : (
    <Link to={`/projects/${slug}`} className="block">
      {children}
    </Link>
  );

const initials = (name: string) =>
  name
    .split(" ")
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

/* ─── Case study card ─────────────────────────────────── */

const CaseCard = ({ project, size }: { project: Project; size: "large" | "small" }) => {
  const { isLocked, accent } = meta(project.slug);
  const blurb = "question" in project && project.question ? project.question : project.description;
  return (
    <article className={`hv2-card hv2-card--${size}`} style={{ "--accent": accent } as React.CSSProperties}>
      <ProjectLink slug={project.slug} locked={isLocked}>
        <div className="hv2-card__media">
          <div className="hv2-card__shot">
            <img src={project.image} alt={project.alt} loading="lazy" draggable={false} />
          </div>
          {isLocked && (
            <span className="hv2-card__lock">
              <Lock size={13} /> Password protected
            </span>
          )}
          <span className="hv2-card__open" aria-hidden>
            <ArrowUpRight size={18} />
          </span>
        </div>
        <div className="hv2-card__copy">
          <h3>{project.title}</h3>
          <p style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{blurb}</p>
        </div>
      </ProjectLink>
    </article>
  );
};

/* ─── Testimonial deck ────────────────────────────────── */

const QuoteDeck = () => {
  const [active, setActive] = useState(0);
  const isPhone = useMediaQuery("(max-width: 760px)");
  const n = reviews.length;
  const half = Math.floor(n / 2);
  const go = (step: number) => setActive((a) => (a + step + n) % n);
  const touchX = useRef<number | null>(null);

  const arrows = (extra = "") => (
    <div className={`hv2-arrows ${extra}`}>
      <button type="button" className="hv2-arrow" onClick={() => go(-1)} aria-label="Previous testimonial">
        <ArrowLeft size={22} />
      </button>
      <button type="button" className="hv2-arrow" onClick={() => go(1)} aria-label="Next testimonial">
        <ArrowRight size={22} />
      </button>
    </div>
  );

  return (
    <section className="hv2-quotes" aria-labelledby="hv2-quotes-title">
      <div className="hv2-wrap hv2-quotes__head">
        <Rise>
          <h2 id="hv2-quotes-title" className="hv2-h2">
            What collaborators say.
          </h2>
          <p className="hv2-lede">Clients and teammates on product thinking, execution and working together.</p>
        </Rise>
        {arrows()}
      </div>

      <div
        className="hv2-deck"
        aria-roledescription="carousel"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {reviews.map((r, i) => {
          const d = ((i - active + n + half) % n) - half; // -2 … 2, 0 is the front card
          const spread = isPhone ? 26 : 380;
          const style: React.CSSProperties = {
            transform: `translateX(${d * spread}px) translateY(${Math.abs(d) * (isPhone ? 10 : 26)}px) rotate(${d * (isPhone ? 2.5 : 4)}deg)`,
            zIndex: 10 - Math.abs(d),
            opacity: Math.abs(d) === 2 ? 0.55 : 1,
          };
          return (
            <figure
              key={r.name}
              className={`hv2-qcard${d === 0 ? " is-active" : ""}`}
              style={style}
              onClick={() => d !== 0 && setActive(i)}
              aria-hidden={d !== 0}
            >
              <blockquote>“{r.text}”</blockquote>
              <figcaption>
                <span className="hv2-avatar" aria-hidden>
                  {initials(r.name)}
                </span>
                <span>
                  <b>{r.name}</b>
                  {r.role}
                </span>
              </figcaption>
            </figure>
          );
        })}
        <p className="hv2-sr" aria-live="polite">
          Testimonial {active + 1} of {n}, from {reviews[active].name}
        </p>
      </div>
      {arrows("hv2-arrows--mobile")}
    </section>
  );
};

/* ─── Copy-email bar ──────────────────────────────────── */

const EmailBar = () => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <div className="hv2-email">
      <div className="hv2-email__bar">
        <span className="hv2-glow hv2-glow--a" aria-hidden />
        <span className="hv2-glow hv2-glow--b" aria-hidden />
        <span className="hv2-glow hv2-glow--c" aria-hidden />
        <span className="hv2-glow hv2-glow--d" aria-hidden />
        <span className="hv2-email__text">
          <span className="hv2-email__label">Copy email</span>
          <span className="hv2-email__addr">{EMAIL}</span>
        </span>
        <button type="button" className="hv2-copy" onClick={copy} aria-label="Copy email address">
          {copied ? <Check size={26} /> : <Copy size={24} />}
        </button>
      </div>
      <div className="hv2-toast" data-show={copied} role="status">
        <Check size={16} /> Email copied. Talk soon!
      </div>
    </div>
  );
};

/* ─── Intro video dialog ──────────────────────────────── */

const VideoDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      videoRef.current?.play().catch(() => {});
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) videoRef.current?.pause();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="hv2-dialog"
      aria-label={INTRO_VIDEO.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="hv2-player">
        <header>
          <h3>{INTRO_VIDEO.title}</h3>
          <button type="button" onClick={onClose} aria-label="Close video">
            <X size={20} />
          </button>
        </header>
        <video ref={videoRef} src={INTRO_VIDEO.src} controls playsInline preload="none" />
      </div>
    </dialog>
  );
};

/* ─── Page ────────────────────────────────────────────── */

const HomeV2 = () => {
  const reduced = useReducedMotion();
  const { hash } = useLocation();
  const [videoOpen, setVideoOpen] = useState(false);

  // Links like /v2#work arrive from other pages: scroll to the section, else start at the top.
  useEffect(() => {
    const el = hash ? document.getElementById(hash.slice(1)) : null;
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }));
    else window.scrollTo(0, 0);
  }, [hash, reduced]);

  const rows: Project[][] = [];
  for (let i = 0; i < ordered.length; i += 2) rows.push(ordered.slice(i, i + 2));

  const canvas = (copy: number) => (
    <div className="hv2-art__canvas" aria-hidden={copy > 0 || undefined}>
      {TILES.map((t) => (
        <div key={t.src} className={`hv2-tile hv2-tile--${t.kind}`} style={{ left: t.x, top: t.y }}>
          <img src={t.src} alt="" loading={copy ? "lazy" : "eager"} draggable={false} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="hv2">
      <a href="#work" className="hv2-sr">
        Skip to work
      </a>

      <V2Nav />

      {/* Hero */}
      <header id="top" className="hv2-hero">
        <div className="hv2-art">
          <div className="hv2-art__track">
            {canvas(0)}
            {canvas(1)}
          </div>
        </div>

        <div className="hv2-hero__content">
          <Rise>
            <div className="hv2-pills">
              <span><b />UX product designer</span>
              <span><b />5+ years</span>
              <span><b />Web &amp; Mobile</span>
            </div>
            <h1>
              Designing clarity into{" "}
              <HeroRotatingWord className="hv2-rot" words={HERO_PHRASES} />
            </h1>
          </Rise>
          <Rise delay={120}>
            <p className="hv2-note">
              <i className="hv2-tick" aria-hidden />
              B2B SaaS, service design and scalable product experiences, from research to developer handoff.
            </p>
            <div className="hv2-actions">
              <a href="#work" className="hv2-btn">See selected work</a>
              <Link to="/about" className="hv2-btn hv2-btn--light">More about me</Link>
            </div>
          </Rise>
        </div>

        <Rise className="hv2-reel">
          <video
            src="/videos/vstate/order-process.mp4"
            autoPlay={!reduced}
            muted
            loop
            playsInline
            controls={reduced}
            preload="metadata"
            aria-label="vState order process, product walkthrough"
          />
        </Rise>
      </header>

      <main>
        {/* Case studies */}
        <section id="work" className="hv2-work" aria-labelledby="hv2-work-title">
          <div className="hv2-wrap">
            <div className="hv2-work__head">
              <Rise>
                <h2 id="hv2-work-title" className="hv2-h2">
                  Work that shipped, and the questions behind it.
                </h2>
              </Rise>
              <a href={RESUME} target="_blank" rel="noopener noreferrer" className="hv2-btn hv2-btn--light hv2-btn--sm">
                View resume <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="hv2-rows">
              {rows.map((pair, r) => (
                <div key={r} className="hv2-row">
                  {pair.map((p, i) => (
                    <CaseCard key={p.slug} project={p} size={(r + i) % 2 === 0 ? "large" : "small"} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section className="hv2-about" aria-labelledby="hv2-about-title">
          <div className="hv2-wrap hv2-about__inner">
            <Rise className="hv2-about__copy">
              <h2 id="hv2-about-title" className="hv2-h2">
                You've seen the work. Here's the designer behind it.
              </h2>
              <p className="hv2-lede">
                Five years of B2B SaaS, compliance and supply-chain products: mapping the whole system first, then making each
                screen do one job well.
              </p>
              <div className="hv2-actions">
                <Link to="/about" className="hv2-btn">About me</Link>
                <button type="button" className="hv2-btn hv2-btn--light" onClick={() => setVideoOpen(true)}>
                  Play video
                </button>
              </div>
            </Rise>
            <div className="hv2-portrait-wrap">
              <button type="button" className="hv2-portrait" onClick={() => setVideoOpen(true)} aria-label={`Play video: ${INTRO_VIDEO.title}`}>
                <img src="/lovable-uploads/sanket-portrait.jpg" alt="" loading="lazy" />
                <span className="hv2-play-icon" aria-hidden>
                  <Play size={26} fill="currentColor" />
                </span>
              </button>
            </div>
          </div>
          <VideoDialog open={videoOpen} onClose={() => setVideoOpen(false)} />
        </section>

        {/* Manifesto */}
        <section aria-labelledby="hv2-manifesto-title">
          <div className="hv2-manifesto__panel">
            <Rise className="hv2-manifesto__card">
              <h2 id="hv2-manifesto-title">
                <span>Systems first.</span>
                <span>Fewer clicks.</span>
                <span>Built to ship.</span>
              </h2>
              <ul className="hv2-chips">
                {skillChips.slice(0, 10).map((c) => (
                  <li key={c.label}>{c.label}</li>
                ))}
              </ul>
            </Rise>
          </div>
        </section>

        <QuoteDeck />

        {/* Playground */}
        <section id="playground" className="hv2-play" aria-labelledby="hv2-play-title">
          <div className="hv2-play__panel">
            <div className="hv2-play__bg" aria-hidden>
              <img src={STACK.front} alt="" loading="lazy" />
            </div>
            <div className="hv2-stack" aria-hidden>
              <div className="hv2-stack__inner">
                <div className="hv2-stack__item hv2-stack__item--backTop"><img src={STACK.backTop} alt="" loading="lazy" /></div>
                <div className="hv2-stack__item hv2-stack__item--backBottom"><img src={STACK.backBottom} alt="" loading="lazy" /></div>
                <div className="hv2-stack__item hv2-stack__item--midTop"><img src={STACK.middleTop} alt="" loading="lazy" /></div>
                <div className="hv2-stack__item hv2-stack__item--midBottom"><img src={STACK.middleBottom} alt="" loading="lazy" /></div>
                <img className="hv2-stack__glow" src={STACK.front} alt="" loading="lazy" />
                <div className="hv2-stack__item hv2-stack__item--front"><img src={STACK.front} alt="" loading="lazy" /></div>
              </div>
            </div>
            <Rise className="hv2-play__copy">
              <h2 id="hv2-play-title" className="hv2-h2">Short briefs and things I build to learn.</h2>
              <p className="hv2-lede">Concept sprints, design assignments, and AI experiments with Claude Code, motion and prototypes.</p>
              <Link to="/v2/playground" className="hv2-btn hv2-btn--white">Enter the playground</Link>
            </Rise>
          </div>

        </section>
      </main>

      {/* Contact */}
      <section id="contact" className="hv2-contact" aria-labelledby="hv2-contact-title">
        <Rise className="hv2-contact__card">
          <div>
            <h2 id="hv2-contact-title">Looking for a designer who brings clarity to complex products?</h2>
            <p className="hv2-lede">Open to senior UX and product design roles. Drop me an email and let's talk.</p>
          </div>
          <EmailBar />
          <div className="hv2-socials">
            <a className="hv2-btn hv2-btn--light hv2-btn--sm" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight size={16} />
            </a>
            <a className="hv2-btn hv2-btn--light hv2-btn--sm" href={DRIBBBLE} target="_blank" rel="noopener noreferrer">
              Dribbble <ArrowUpRight size={16} />
            </a>
          </div>
        </Rise>
      </section>

      <V2Footer />
    </div>
  );
};

export default HomeV2;
