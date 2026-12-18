import { useEffect, useRef, useState } from "react";

export const useMediaQuery = (query: string) => {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
};

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

/* ─── Scroll-linked text: words brighten as the paragraph scrolls through view ─── */

const DIM = 0.22;

export const ScrollTextReveal = ({
  paragraphs,
}: {
  paragraphs: { text: string; className?: string }[];
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const words = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-word]"));
    if (reduced) {
      words.forEach((w) => (w.style.opacity = "1"));
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the top reaches 80% of the viewport, 1 when the bottom reaches 45%.
      const start = vh * 0.8;
      const end = vh * 0.45;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height)));
      const lit = progress * words.length;
      words.forEach((w, i) => {
        const t = Math.min(1, Math.max(0, lit - i));
        w.style.opacity = String(DIM + (1 - DIM) * t);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  return (
    <div ref={ref} className="flex flex-col gap-7">
      {paragraphs.map((p) => (
        <p key={p.text} className={p.className} aria-label={p.text}>
          {p.text.split(" ").map((word, i) => (
            <span key={i} aria-hidden data-word-wrap>
              {i > 0 && " "}
              <span data-word className="transition-opacity duration-150" style={{ opacity: DIM }}>
                {word}
              </span>
            </span>
          ))}
        </p>
      ))}
    </div>
  );
};

/* ─── Rise: blur-to-sharp fade with a small lift, once, when scrolled into view ─── */

export const Rise = ({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "p" | "li";
}) => {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -60px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={`rise ${inView ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
};
