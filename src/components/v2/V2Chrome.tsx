import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { Rise } from "@/components/home/shared";
import { projects } from "@/data/projects";
import { v1Path } from "@/lib/routes";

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
export const caseHref = (slug: string) => (hasV2CaseStudy(slug) ? `/projects/${slug}` : v1Path(`/projects/${slug}`));

export const DRIBBBLE = "https://dribbble.com/sanket_works";

/* The intro video isn't recorded yet: the dialog says so instead of playing a stand-in. */
export const INTRO_VIDEO = { title: "A quick look at how I work" };

export const IntroVideoDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="hv2-dialog"
      aria-label={INTRO_VIDEO.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="hv2-soon">
        <button type="button" className="hv2-soon__close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
        <span className="hv2-soon__tag">Video</span>
        <h3>Coming soon</h3>
        <p>{INTRO_VIDEO.title}, in a short video. Check back soon.</p>
        <button type="button" className="hv2-btn hv2-btn--sm" onClick={onClose}>Got it</button>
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
  if (window.location.pathname === "/") window.history.replaceState(window.history.state, "", `#${id}`);
  return true;
};

/* Home and the logo, clicked on the home page itself: back to the top. */
const toTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || window.location.pathname !== "/") return;
  e.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  window.history.replaceState(window.history.state, "", "/");
};

const inPage = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // new tab and the like
  if (scrollToSection(id)) e.preventDefault();
};

/* Three offset lines (Jam "menu", MIT) that turn into a cross when the menu is open. */
const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
    <path
      fill="currentColor"
      d="M6 7h5a1 1 0 0 1 0 2H6a1 1 0 0 1 0-2Zm7 8h5a1 1 0 0 1 0 2h-5a1 1 0 0 1 0-2Zm-7-4h12a1 1 0 0 1 0 2H6a1 1 0 0 1 0-2Z"
    />
  </svg>
);

export const V2Nav = () => {
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const onPlay = pathname.startsWith("/playground");
  const onAbout = pathname.startsWith("/about");
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // A closed panel stays out of the tab order (React 18 doesn't pass `inert` through).
  useEffect(() => {
    panelRef.current?.toggleAttribute("inert", !open);
  }, [open]);

  // Close on navigation, on Escape, and on a tap outside the nav.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const close = () => setOpen(false);
  const links = (
    <>
      <li><Link to="/" className={onHome ? "is-active" : ""} aria-current={onHome ? "page" : undefined} onClick={(e) => { close(); toTop(e); }}>Home</Link></li>
      <li><Link to="/#work" onClick={(e) => { close(); inPage("work")(e); }}>Work</Link></li>
      <li><Link to="/playground" className={onPlay ? "is-active" : ""} aria-current={onPlay ? "page" : undefined} onClick={close}>Playground</Link></li>
      <li><Link to="/about" className={onAbout ? "is-active" : ""} aria-current={onAbout ? "page" : undefined} onClick={close}>About</Link></li>
      <li><a href={RESUME} target="_blank" rel="noopener noreferrer" onClick={close}>Resume</a></li>
    </>
  );

  return (
    <nav ref={navRef} className="hv2-nav" data-open={open} aria-label="Main">
      <Link to="/" className="hv2-logo" aria-label="Sanket Donekar, home" onClick={(e) => { close(); toTop(e); }}>
        Sanket<b>.</b>
      </Link>
      <ul className="hv2-nav__links">{links}</ul>
      <div className="hv2-nav__end">
        <Link to="/#contact" className="hv2-nav__cta" onClick={(e) => { close(); inPage("contact")(e); }}>Let's talk</Link>
        <button
          type="button"
          className="hv2-nav__menu"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="hv2-mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={24} strokeWidth={1.75} /> : <MenuIcon />}
        </button>
      </div>
      <div ref={panelRef} id="hv2-mobile-nav" className="hv2-nav__panel" aria-hidden={!open}>
        <div className="hv2-nav__panel-inner">
          <ul>{links}</ul>
          <div className="hv2-nav__contact">
            <p>Prefer email? Copy it here.</p>
            <EmailBar />
          </div>
        </div>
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
