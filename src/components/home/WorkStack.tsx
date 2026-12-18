import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { PasswordProtectedProject } from "@/components/PasswordProtectedProject";
import { projects as projectData } from "@/data/projects";
import { lockedProjects } from "@/data/lockedProjects";
import { Rise, useMediaQuery, useReducedMotion } from "./shared";
import { v1Path } from "@/lib/routes";

export type WorkProject = {
  slug: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  category: string;
  year?: string;
  metric?: string;
  /** The question the project answered: the card's headline. */
  question?: string;
  stats?: { value: string; label: string }[];
  team?: string;
  imageFit?: "cover" | "contain";
};

const meta = (slug: string) => {
  const data = projectData[slug];
  const locked = lockedProjects[slug];
  return {
    isLocked: (data?.isProtected ?? false) || !!locked,
    accent: data?.accentColor ?? locked?.accentColor ?? "#ff5900",
  };
};

const ProjectLink = ({ slug, locked, className, children }: { slug: string; locked: boolean; className?: string; children: React.ReactNode }) =>
  locked ? (
    <PasswordProtectedProject to={v1Path(`/projects/${slug}`)} className={className}>
      {children}
    </PasswordProtectedProject>
  ) : (
    <Link to={v1Path(`/projects/${slug}`)} className={className}>
      {children}
    </Link>
  );

/* ─── Big card: question, three numbers, who did what; screens on the right ─── */

const BigCard = ({ project, index }: { project: WorkProject; index: number }) => {
  const { isLocked, accent } = meta(project.slug);
  const name = project.title.split(",")[0];

  return (
    <ProjectLink slug={project.slug} locked={isLocked} className="block">
      <article
        className="work-card group origin-top grid grid-cols-1 gap-4 rounded-[26px] border border-white/10 bg-[#0d0d0d] p-3 md:p-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6"
        style={{ "--accent": accent } as React.CSSProperties}
      >
        {/* Text */}
        <div className="flex flex-col gap-5 p-3 md:p-5 lg:py-6">
          <span className="keep-color text-[12px] font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>
            {String(index + 1).padStart(2, "0")} · {name} · {project.category.split(" · ")[0]}
          </span>
          <h3 className="text-[26px] md:text-[32px] font-medium leading-[1.15] tracking-[-0.02em] text-white">
            {project.question}
          </h3>
          <p className="text-[15px] leading-[1.6] font-light text-white/55 lg:hidden">{project.description}</p>

          {project.stats && (
            <dl className="work-stats grid grid-cols-3 rounded-[16px] border border-white/10 bg-white/[0.03]">
              {project.stats.map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-1 px-2 py-4 text-center">
                  <dt className="order-2 text-[12px] leading-tight font-light text-white/45">{s.label}</dt>
                  <dd className="order-1 text-[22px] md:text-[26px] font-medium leading-none tracking-[-0.02em] text-white">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
            {project.team && (
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[13px] font-light text-white/60">
                {project.team}
              </span>
            )}
            <span className="work-cta keep-color inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-medium text-black">
              {isLocked ? <Lock size={14} /> : null}
              {isLocked ? "Unlock case study" : "Read case study"}
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </div>

        {/* Screens on a tint of the project's own colour */}
        <div
          className="work-stage relative min-h-[260px] overflow-hidden rounded-[20px] md:min-h-[380px] lg:min-h-[440px]"
          style={{ background: `radial-gradient(120% 90% at 70% 100%, ${accent}55 0%, ${accent}14 55%, transparent 85%), #111` }}
        >
          <img
            src={project.image}
            alt={project.alt}
            loading="lazy"
            className={`absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
              project.imageFit === "contain" ? "object-contain p-6" : "object-cover"
            }`}
          />
        </div>
      </article>
    </ProjectLink>
  );
};

/* ─── Compact card for the rest of the work ─── */

const SmallCard = ({ project }: { project: WorkProject }) => {
  const { isLocked, accent } = meta(project.slug);
  return (
    <ProjectLink slug={project.slug} locked={isLocked} className="block h-full">
      <article className="small-card group flex h-full flex-col overflow-hidden rounded-[22px] border border-white/10 bg-[#0d0d0d] p-2.5 transition-transform duration-300 hover:-translate-y-1">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[15px]">
          <img
            src={project.image}
            alt={project.alt}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${
              project.slug === "tutoronboarding" ? "scale-[1.4]" : ""
            }`}
          />
        </div>
        <div className="flex flex-1 flex-col gap-2 px-2.5 pb-2 pt-4">
          <span className="keep-color text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>
            {project.category.split(" · ").slice(0, 2).join(" · ")}
          </span>
          <h3 className="text-[19px] font-medium leading-[1.2] tracking-[-0.01em] text-white">{project.title}</h3>
          <div className="mt-auto flex items-center justify-between gap-3 pt-2">
            <span className="text-[13px] font-light text-white/50">{project.metric}</span>
            <ArrowUpRight size={18} className="text-white/40 transition-colors group-hover:text-white" />
          </div>
        </div>
      </article>
    </ProjectLink>
  );
};

/* Desktop: the big cards stack up as you scroll, each sliding over the last,
   and the glow behind them takes the colour of the card in view. */
export const WorkStack = ({ big, small }: { big: WorkProject[]; small: WorkProject[] }) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const reduced = useReducedMotion();
  const stacked = isDesktop && !reduced;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-accent]"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) root.style.setProperty("--work-accent", (e.target as HTMLElement).dataset.accent!);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [big.length]);

  /* Depth: as the next card slides over, the one beneath settles back (a touch
     smaller and darker). Tied straight to scroll, so it never reverses on its own. */
  useEffect(() => {
    if (!stacked) return;
    const root = rootRef.current;
    if (!root) return;
    const slots = Array.from(root.querySelectorAll<HTMLElement>("[data-accent]"));
    let frame = 0;
    const update = () => {
      frame = 0;
      slots.forEach((slot, i) => {
        const card = slot.firstElementChild?.firstElementChild as HTMLElement | null;
        const next = slots[i + 1];
        if (!card) return;
        if (!next) {
          card.style.transform = "";
          card.style.filter = "";
          return;
        }
        const a = slot.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        const covered = Math.min(1, Math.max(0, 1 - (b.top - a.top) / a.height));
        card.style.transform = `scale(${(1 - covered * 0.05).toFixed(4)})`;
        card.style.filter = `brightness(${(1 - covered * 0.4).toFixed(3)})`;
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
      slots.forEach((slot) => {
        const card = slot.firstElementChild?.firstElementChild as HTMLElement | null;
        if (card) {
          card.style.transform = "";
          card.style.filter = "";
        }
      });
    };
  }, [stacked, big.length]);

  return (
    <div ref={rootRef} className="work-root relative" style={{ "--work-accent": meta(big[0]?.slug ?? "").accent } as React.CSSProperties}>
      {/* The glow follows the page while the cards scroll past. */}
      <div aria-hidden className="pointer-events-none sticky top-0 -mb-[100vh] h-screen">
        <div className="work-glow absolute inset-0" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-6 lg:px-10">
        <div className="flex flex-col gap-6 lg:gap-10">
          {big.map((project, i) => (
            <div
              key={project.slug}
              data-accent={meta(project.slug).accent}
              className={stacked ? "sticky" : ""}
              style={stacked ? { top: `${96 + i * 14}px` } : undefined}
            >
              <BigCard project={project} index={i} />
            </div>
          ))}
        </div>

        {small.length > 0 && (
          <div className="mt-20">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h3 className="text-[22px] md:text-[26px] font-medium tracking-[-0.02em] text-white">More shipped work</h3>
              <span className="text-[14px] font-light text-white/40">{small.length} more case studies</span>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {small.map((p, i) => (
                <Rise key={p.slug} delay={i * 90} className="h-full">
                  <SmallCard project={p} />
                </Rise>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
