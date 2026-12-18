import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { Rise } from "@/components/home/shared";
import { projects } from "@/data/projects";
import { ThemeToggle } from "@/components/ThemeToggle";

/* Nav and closing contact block shared by the v2 pages. */

export const EMAIL = "sanket.donekar@gmail.com";
export const RESUME = "/Sanket_Donekar_UX_Designer_CV.pdf";
export const LINKEDIN = "https://www.linkedin.com/in/sanketworks/";
/* Block-based, unlocked case studies have a v2 page; the hand-built and
   password-protected ones still open the current pages. */
const HAND_WRITTEN_V2 = new Set(["talentaxis"]); // studies with their own v2 content (CaseStudyV2's CUSTOM)
export const hasV2CaseStudy = (slug: string) => {
  const p = projects[slug];
  return !!p && !p.isProtected && (!!p.blocks?.length || HAND_WRITTEN_V2.has(slug));
};
export const caseHref = (slug: string) => (hasV2CaseStudy(slug) ? `/v2/projects/${slug}` : `/projects/${slug}`);

export const DRIBBBLE = "https://dribbble.com/sanket_works";

/* Placeholder until a 30–60s intro video is recorded: swap the file and title. */
export const INTRO_VIDEO = { src: "/videos/vstate/order-process.mp4", title: "A quick look at how I work" };

export const IntroVideoDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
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

/* Scrolls to a section on the current page. Returns false when it isn't here,
   so a link can fall back to navigating to the page that has it. */
export const scrollToSection = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  if (window.location.pathname === "/v2") window.history.replaceState(window.history.state, "", `#${id}`);
  return true;
};

/* Home and the logo, clicked on the home page itself: back to the top. */
const toTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || window.location.pathname !== "/v2") return;
  e.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  window.history.replaceState(window.history.state, "", "/v2");
};

const inPage = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // new tab and the like
  if (scrollToSection(id)) e.preventDefault();
};

export const V2Nav = () => {
  const { pathname } = useLocation();
  const onHome = pathname === "/v2";
  const onPlay = pathname.startsWith("/v2/playground");
  const onAbout = pathname.startsWith("/v2/about");

  return (
    <nav className="hv2-nav" aria-label="Main">
      <Link to="/v2" className="hv2-logo" aria-label="Sanket Donekar, home" onClick={toTop}>
        Sanket<b>.</b>
      </Link>
      <ul>
        <li><Link to="/v2" className={onHome ? "is-active" : ""} onClick={toTop}>Home</Link></li>
        <li><Link to="/v2#work" onClick={inPage("work")}>Work</Link></li>
        <li><Link to="/v2/playground" className={onPlay ? "is-active" : ""}>Playground</Link></li>
        <li><Link to="/v2/about" className={onAbout ? "is-active" : ""}>About</Link></li>
        <li><a href={RESUME} target="_blank" rel="noopener noreferrer">Resume</a></li>
      </ul>
      <div className="hv2-nav__end">
        <ThemeToggle />
        <Link to="/v2#contact" className="hv2-nav__cta" onClick={inPage("contact")}>Let's talk</Link>
      </div>
    </nav>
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

/* Closing contact block, as in the reference: shared by every v2 page. */
export const V2Contact = () => (
  <section id="contact" className="hv2-contact" aria-labelledby="hv2-contact-title">
    {/* Light theme only: a painted field behind the card, softened so the card stays the focus. */}
    <div className="hv2-contact__art" aria-hidden>
      <img src="/v2/footer-field.webp" alt="" loading="lazy" decoding="async" draggable={false} />
    </div>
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
);
