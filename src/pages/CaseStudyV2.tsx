import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projects, UNPUBLISHED, type ProjectBlock, type ProjectData } from "@/data/projects";
import { BlockRenderer } from "@/components/ProjectBlocks";
import { LazyVideo } from "@/components/LazyVideo";
import { Rise } from "@/components/home/shared";
import { V2Contact, V2Nav, hasV2CaseStudy } from "@/components/v2/V2Chrome";
import { talentAxisV2 } from "@/components/v2/TalentAxisV2";
import type { CaseChapter, CustomStudy } from "@/components/v2/caseTypes";
import "@/styles/home-v2.css";
import { v1Path } from "@/lib/routes";

/* v2 case study, in the reference's structure: big title, hero, a sticky
   contents rail, then one row per chapter (title left, text right, visuals
   full width), the outcome in a dark panel, and the contact block.
   Every chapter comes from the project's blocks in data/projects.ts. */

/* ─── Small parts ─────────────────────────────────────── */

/* "Label: detail" strings read as a bold lead followed by the detail. */
const Lead = ({ text }: { text: string }) => {
  const i = text.indexOf(": ");
  if (i < 0 || i > 70) return <>{text}</>;
  return (
    <>
      <b>{text.slice(0, i)}.</b> {text.charAt(i + 2).toUpperCase() + text.slice(i + 3)}
    </>
  );
};

const Bullets = ({ items, numbered = false }: { items: string[]; numbered?: boolean }) => {
  const Tag = numbered ? "ol" : "ul";
  return (
    <Tag className={`cs-list${numbered ? " cs-list--num" : ""}`}>
      {items.map((t) => (
        <li key={t}>
          <Lead text={t} />
        </li>
      ))}
    </Tag>
  );
};

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

const Media = ({ src, alt, controls, poster }: { src: string; alt: string; controls?: boolean; poster?: string }) =>
  controls ? (
    <video src={src} poster={poster} controls playsInline preload="metadata" aria-label={alt} />
  ) : isVideo(src) ? (
    <LazyVideo src={src} poster={poster} className="cs-video" />
  ) : (
    <img src={src} alt={alt} loading="lazy" />
  );

/* A figure with a caption that starts with a bold lead, as in the reference. */
const Figure = ({ src, alt, title, note, controls, poster }: { src: string; alt: string; title?: string; note?: string; controls?: boolean; poster?: string }) => (
  <figure className="cs-fig">
    <div className="cs-fig__frame">
      <Media src={src} alt={alt} controls={controls} poster={poster} />
    </div>
    {(title || note) && (
      <figcaption>
        {title && <b>{title}.</b>} {note}
      </figcaption>
    )}
  </figure>
);

/* ─── Blocks ──────────────────────────────────────────── */

type Parts = { body?: React.ReactNode; wide?: React.ReactNode };

/* Splits each block into what sits in the text column and what spans the row. */
const partsFor = (b: ProjectBlock, project: ProjectData): Parts => {
  switch (b.type) {
    case "rich-text":
      return {
        body: (
          <>
            {b.highlight && <p className="cs-lead">{b.highlight}</p>}
            {b.content && <p>{b.content}</p>}
          </>
        ),
      };
    case "problem-statement":
      return {
        body: (
          <>
            {b.highlight && <p className="cs-lead">{b.highlight}</p>}
            {b.content && <p>{b.content}</p>}
            <Bullets items={b.list} />
          </>
        ),
      };
    case "role-list":
      return {
        body: (
          <>
            {b.highlight && <p className="cs-lead">{b.highlight}</p>}
            {b.content && <p>{b.content}</p>}
            <Bullets items={b.roles} />
          </>
        ),
      };
    case "process-steps":
      return {
        body: (
          <>
            {b.highlight && <p className="cs-lead">{b.highlight}</p>}
            {b.content && <p>{b.content}</p>}
            <Bullets items={b.steps} numbered />
          </>
        ),
      };
    case "goals-list":
      return { body: <Bullets items={b.goals} numbered /> };
    case "design-system":
      return {
        body: (
          <>
            {b.highlight && <p className="cs-lead">{b.highlight}</p>}
            {b.content && <p>{b.content}</p>}
            <Bullets items={b.items} />
          </>
        ),
      };
    case "accessibility":
      return { body: <Bullets items={b.items} /> };
    case "user-flow-popup":
      return {
        body: (
          <>
            {b.highlight && <p className="cs-lead">{b.highlight}</p>}
            {b.content && <p>{b.content}</p>}
            <Bullets items={b.steps} />
          </>
        ),
      };
    case "triggers":
      return {
        body: (
          <>
            {b.triggers.map((t) => (
              <Fragment key={t.category}>
                <h4 className="cs-sub">{t.category}</h4>
                <Bullets items={t.terms} />
              </Fragment>
            ))}
          </>
        ),
      };
    case "info-architecture":
      return {
        body: (
          <>
            {b.highlight && <p className="cs-lead">{b.highlight}</p>}
            {b.content && <h4 className="cs-sub">{b.content}</h4>}
            <ul className="cs-chips">
              {b.modules.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </>
        ),
        wide: b.image ? <Figure src={b.image} alt={b.title ?? "Information architecture"} /> : undefined,
      };
    case "challenges":
      return {
        wide: (
          <div className="cs-pairs">
            {b.challenges.map((c) => (
              <article key={c.challenge}>
                <div>
                  <span className="cs-tag cs-tag--bad">Friction</span>
                  <h4>{c.challenge}</h4>
                </div>
                <div>
                  <span className="cs-tag cs-tag--good">Design response</span>
                  <p>{c.solution}</p>
                </div>
              </article>
            ))}
          </div>
        ),
      };
    case "trade-offs":
      return {
        body: b.intro ? <p>{b.intro}</p> : undefined,
        wide: (
          <div className="cs-pairs cs-pairs--three">
            {b.items.map((it) => (
              <article key={it.option}>
                <div>
                  <span className={`cs-tag cs-tag--${it.status === "selected" ? "good" : it.status === "rejected" ? "bad" : "plain"}`}>
                    {it.statusLabel ?? it.status}
                  </span>
                  <h4>{it.option}</h4>
                </div>
                <div>
                  <b className="cs-pairs__k">{b.labels?.reasoning ?? "Why"}</b>
                  <p>{it.reasoning}</p>
                </div>
                <div>
                  <b className="cs-pairs__k">{b.labels?.tradeOff ?? "Trade-off"}</b>
                  <p>{it.tradeOff}</p>
                </div>
              </article>
            ))}
          </div>
        ),
      };
    case "metrics-grid":
      return {
        wide: (
          <div className="cs-metrics">
            {b.metrics.map((m) => (
              <div key={m.label}>
                <strong>{m.value}</strong>
                <b>{m.label}</b>
                {m.description && <p>{m.description}</p>}
              </div>
            ))}
          </div>
        ),
      };
    case "personas":
      return {
        wide: (
          <div className="cs-personas">
            {b.personas.map((p) => (
              <article key={p.name}>
                <header>
                  {p.image && <img src={p.image} alt="" loading="lazy" />}
                  <div>
                    <h4>{p.name}</h4>
                    <p>{p.role}</p>
                  </div>
                </header>
                {p.quote && <blockquote>“{p.quote}”</blockquote>}
                {p.goals?.length > 0 && (
                  <>
                    <h5>Goals</h5>
                    <Bullets items={p.goals} />
                  </>
                )}
                {p.painPoints?.length > 0 && (
                  <>
                    <h5>Pain points</h5>
                    <Bullets items={p.painPoints} />
                  </>
                )}
              </article>
            ))}
          </div>
        ),
      };
    case "core-screens": {
      const shots = b.screens.filter((s): s is { title: string; image: string; description?: string } => typeof s === "object");
      const labels = b.screens.filter((s): s is string => typeof s === "string");
      return {
        body: (
          <>
            {b.highlight && <p className="cs-lead">{b.highlight}</p>}
            {labels.length > 0 && <Bullets items={labels} />}
          </>
        ),
        wide: shots.length ? (
          <div className="cs-shots">
            {shots.map((s) => (
              <Figure key={s.image} src={s.image} alt={s.title} title={s.title} note={s.description} />
            ))}
          </div>
        ) : undefined,
      };
    }
    case "wireframes":
      return {
        body: b.highlight ? <p className="cs-lead">{b.highlight}</p> : undefined,
        wide: (
          <div className="cs-grid3">
            {b.items.map((src, i) => (
              <div key={src} className="cs-fig__frame">
                <img src={src} alt={`Wireframe ${i + 1}`} loading="lazy" />
              </div>
            ))}
          </div>
        ),
      };
    case "image":
      return { wide: <Figure src={b.src} alt={b.title ?? b.caption ?? project.title} note={b.caption} controls={b.controls} poster={b.poster} /> };
    case "prototype":
      return {
        body: b.description ? <p>{b.description}</p> : undefined,
        wide: (
          <div className="cs-proto" style={b.height ? { height: b.height } : undefined}>
            <iframe
              title={b.title ?? "Interactive prototype"}
              src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(b.url + "&scaling=scale-down")}`}
              allowFullScreen
              loading="lazy"
            />
          </div>
        ),
      };
    case "learnings":
      return {
        body: (
          <>
            <Bullets items={b.learnings} />
            {b.future?.length > 0 && (
              <>
                <h4 className="cs-sub">What I'd do next</h4>
                <Bullets items={b.future} />
              </>
            )}
          </>
        ),
      };
    case "impact":
      return { body: <Bullets items={b.items} /> };
    case "custom-component":
      // Interactive diagrams built for the case study keep their own design.
      return {
        wide: (
          <div className="cs-custom">
            <BlockRenderer block={{ ...b, title: undefined }} accentColor={project.accentColor} projectId={project.id} />
          </div>
        ),
      };
    case "asset-placeholder":
      return {}; // an internal "asset needed" marker, not shown publicly
    default:
      return {};
  }
};

/* ─── Chapters ────────────────────────────────────────── */

type Chapter = { id: string; title: string; outcome: boolean; bare: boolean; parts: Parts[] };

/* Diagrams that print their own heading: their chapter row hides its title. */
const SELF_TITLED = new Set(["SnackHackIA", "SnackHackPersonalization", "RedBerylBeforeAfter", "RedBerylIA", "RedBerylDesignDev"]);

const cleanTitle = (t: string) => t.replace(/^\d+\.\s*/, "").trim();

/* A titled block opens a chapter; untitled blocks (mostly images) join the one before. */
const chaptersFor = (project: ProjectData): Chapter[] => {
  const out: Chapter[] = [];
  (project.blocks ?? []).forEach((b, i) => {
    const parts = partsFor(b, project);
    if (!parts.body && !parts.wide) return;
    const title = b.title ? cleanTitle(b.title) : "";
    const last = out[out.length - 1];
    if (!title && last && !last.outcome) {
      last.parts.push(parts);
      if (b.type !== "custom-component" || !SELF_TITLED.has(b.componentName)) last.bare = false;
      return;
    }
    const bare = b.type === "custom-component" && SELF_TITLED.has(b.componentName);
    out.push({ id: `cs-${i}`, title: title || "Overview", outcome: b.type === "impact", bare, parts: [parts] });
  });
  return out;
};

const ChapterRow = ({ c }: { c: Chapter }) => (
  <section id={c.id} className={`cs-row${c.outcome ? " cs-row--outcome" : ""}${c.bare ? " cs-row--bare" : ""}`} aria-labelledby={`${c.id}-t`}>
    <Rise className="cs-row__grid">
      <h2 id={`${c.id}-t`}>{c.outcome ? "Outcome" : c.title}</h2>
      <div className="cs-body">
        {c.outcome && c.title !== "Overview" && <p className="cs-note">{c.title}</p>}
        {c.parts.map((p, i) => p.body && <Fragment key={i}>{p.body}</Fragment>)}
      </div>
    </Rise>
    {c.parts.map((p, i) => p.wide && <div key={i} className="cs-wide">{p.wide}</div>)}
  </section>
);

/* Hand-written studies: each segment's text, then its visuals, in order. */
const CUSTOM: Record<string, CustomStudy> = { talentaxis: talentAxisV2 };

const CustomRow = ({ c }: { c: CaseChapter }) => (
  <section
    id={c.id}
    className={`cs-row${c.outcome ? " cs-row--outcome" : ""}${c.dark ? " cs-row--dark" : ""}`}
    aria-label={c.outcome ? "Outcome" : c.title}
  >
    {c.segments.map((s, i) => (
      <Fragment key={i}>
        {!c.bare && (i === 0 || s.body) && (
          <Rise className={`cs-row__grid${i > 0 ? " cs-row__grid--next" : ""}`}>
            <div className="cs-row__head">
              {i === 0 && <h2>{c.outcome ? "Outcome" : c.title}</h2>}
              {i === 0 && c.outcome && <p className="cs-note">{c.title}</p>}
              {s.label && <p className="cs-step">{s.label}</p>}
            </div>
            <div className="cs-body">{s.body}</div>
          </Rise>
        )}
        {s.wide && <div className="cs-wide">{s.wide}</div>}
      </Fragment>
    ))}
  </section>
);

/* ─── Page ────────────────────────────────────────────── */

const CaseStudyV2 = () => {
  const { slug = "" } = useParams();
  const project = UNPUBLISHED.has(slug) ? undefined : projects[slug];
  const custom = CUSTOM[slug];
  const chapters = useMemo(() => (project && !custom ? chaptersFor(project) : []), [project, custom]);
  // What the contents rail lists, in page order.
  const railItems = useMemo(
    () =>
      custom
        ? [...custom.chapters.filter((c) => !c.outcome), ...custom.chapters.filter((c) => c.outcome)].map((c) => ({
            id: c.id,
            title: c.outcome ? "Outcome" : c.title,
          }))
        : [...chapters.filter((c) => !c.outcome), ...chapters.filter((c) => c.outcome).map((c) => ({ ...c, title: "Outcome" }))],
    [custom, chapters]
  );
  const [active, setActive] = useState("cs-summary");
  const navRef = useRef<HTMLElement>(null);

  // Braces matter: scrollTo returns a Promise in current Chrome, and an effect must not return one.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const ids = ["cs-summary", ...railItems.map((c) => c.id)];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [railItems]);

  // The rail scrolls on its own; keep the current chapter in its view without moving the page.
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>(".is-active");
    if (!nav || !link) return;
    const top = link.offsetTop - nav.clientHeight / 2 + link.offsetHeight / 2;
    nav.scrollTo({ top, behavior: "smooth" });
  }, [active]);

  // Unknown studies go back home; locked or not-yet-converted ones open the original (/v1) pages.
  if (!project) return <Navigate to="/" replace />;
  if (!hasV2CaseStudy(slug)) return <Navigate to={v1Path(`/projects/${slug}`)} replace />;

  const facts = [
    { k: "Role", v: project.role },
    { k: "Type", v: project.type },
    { k: "Industry", v: project.industry },
    { k: "Timeline", v: [project.duration, project.timeline].filter(Boolean).join(" · ") },
    { k: "Platforms", v: project.platforms },
  ].filter((f) => f.v);
  const links = [...(project.links ?? []), ...(custom?.links ?? [])].filter((l) => l.text && l.url);
  const outcome = chapters.filter((c) => c.outcome);
  const rest = chapters.filter((c) => !c.outcome);

  return (
    <div className="hv2">
      <V2Nav />

      <main className="cs">
        <header className="hv2-wrap cs-head">
          <h1>{project.title}</h1>
        </header>
        <div className="hv2-wrap cs-hero">
          <img src={project.headerImage} alt="" />
        </div>

        <div className="hv2-wrap cs-layout">
          <aside className="cs-rail" aria-label="Case study contents">
            <Link to="/#work" className="cs-back">
              <ArrowLeft size={16} /> Back home
            </Link>
            <nav ref={navRef}>
              <ol>
                {[{ id: "cs-summary", title: "Summary" }, ...railItems].map((c) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`} title={c.title} className={active === c.id ? "is-active" : undefined} onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(c.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}>
                      <span>{c.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="cs-main">
            <section id="cs-summary" className="cs-row" aria-labelledby="cs-summary-t">
              <Rise className="cs-row__grid">
                <h2 id="cs-summary-t">Summary</h2>
                <div className="cs-body">
                  {project.subtitle && <p className="cs-lead">{project.subtitle}</p>}
                  <p>{project.intro}</p>
                  {project.quote && <blockquote className="cs-quote">“{project.quote}”</blockquote>}
                  <dl className="cs-facts">
                    {facts.map((f) => (
                      <div key={f.k}>
                        <dt>{f.k}</dt>
                        <dd>{f.v}</dd>
                      </div>
                    ))}
                  </dl>
                  {(links.length > 0 || project.clientWebsite) && (
                    <div className="cs-links">
                      {links.map((l) => (
                        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="hv2-btn hv2-btn--light hv2-btn--sm">
                          {l.text} <ArrowUpRight size={16} />
                        </a>
                      ))}
                      {project.clientWebsite && (
                        <a href={project.clientWebsite} target="_blank" rel="noopener noreferrer" className="hv2-btn hv2-btn--light hv2-btn--sm">
                          Live site <ArrowUpRight size={16} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </Rise>
            </section>

            {custom ? (
              <>
                {custom.chapters.filter((c) => !c.outcome).map((c) => (
                  <CustomRow key={c.id} c={c} />
                ))}
                {custom.chapters.filter((c) => c.outcome).map((c) => (
                  <CustomRow key={c.id} c={c} />
                ))}
              </>
            ) : (
              <>
                {rest.map((c) => (
                  <ChapterRow key={c.id} c={c} />
                ))}
                {outcome.map((c) => (
                  <ChapterRow key={c.id} c={c} />
                ))}
              </>
            )}
          </div>
        </div>
      </main>

      <V2Contact />
    </div>
  );
};

export default CaseStudyV2;
