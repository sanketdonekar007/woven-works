import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";

/* Nav and footer shared by the v2 pages. */

export const EMAIL = "sanket.donekar@gmail.com";
export const RESUME = "/Sanket_Donekar_UX_Designer_CV.pdf";
export const LINKEDIN = "https://www.linkedin.com/in/sanketworks/";
export const DRIBBBLE = "https://dribbble.com/sanket_works";

export const V2Nav = () => {
  const { pathname } = useLocation();
  const onHome = pathname === "/v2";
  const onPlay = pathname.startsWith("/v2/playground");

  return (
    <nav className="hv2-nav" aria-label="Main">
      <Link to="/v2" className="hv2-logo" aria-label="Sanket Donekar, home">
        Sanket<b>.</b>
      </Link>
      <ul>
        <li><Link to="/v2" className={onHome ? "is-active" : ""}>Home</Link></li>
        <li><Link to="/v2#work">Work</Link></li>
        <li><Link to="/v2/playground" className={onPlay ? "is-active" : ""}>Playground</Link></li>
        <li><Link to="/about">About</Link></li>
        <li><a href={RESUME} target="_blank" rel="noopener noreferrer">Resume</a></li>
      </ul>
      <div className="hv2-nav__end">
        <ThemeToggle />
        <Link to="/v2#contact" className="hv2-nav__cta">Let's talk</Link>
      </div>
    </nav>
  );
};

export const V2Footer = () => (
  <footer className="hv2-foot">
    <div className="hv2-wrap hv2-foot__inner">
      <span>© 2026 Sanket Donekar</span>
      <span className="hv2-foot__links">
        <a href={RESUME} target="_blank" rel="noopener noreferrer">Resume</a>
        <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <Link to="/">Current home</Link>
      </span>
    </div>
  </footer>
);
