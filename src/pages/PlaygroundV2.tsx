import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, MousePointerClick, Play, Plus, X } from "lucide-react";
import { V2Contact, V2Nav, caseHref } from "@/components/v2/V2Chrome";
import { playItems, type FilmItem, type Interactive, type Media, type PlayItem, type ProjectItem, type ProjectMeta, type Prototype } from "@/data/playgroundV2";
import { projects as projectData } from "@/data/projects";
import { useReducedMotion } from "@/components/home/shared";
import "@/styles/home-v2.css";

/* v2 playground: side projects and AI films in a masonry wall.
   A project opens as a scrolling write-up; a film plays in a viewer. */

const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* Cards stay short: never taller than square, never wider than 16:9. */
const cardRatio = (r: number) => Math.min(16 / 9, Math.max(1, r));


const metaFor = (item: ProjectItem): ProjectMeta | undefined =>
  item.meta ?? (item.slug ? (projectData as Record<string, ProjectMeta>)[item.slug] : undefined);
const shortTitle = (t: string) => t.split(/[,.]|-(?=[A-Z])/)[0].trim();

/* ─── Smooth wheel scrolling inside the modal ─────────── */

/* Wheel input eases toward its target instead of jumping; keyboard, touch and
   scrollbar dragging stay native. */
const useSmoothWheel = (ref: React.RefObject<HTMLElement>, enabled: boolean, resetKey: unknown) => {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let target = el.scrollTop;
    let current = el.scrollTop;
    let frame = 0;

    const max = () => el.scrollHeight - el.clientHeight;
    const tick = () => {
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.5) current = target;
      el.scrollTop = current;
      frame = current === target ? 0 : requestAnimationFrame(tick);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch zoom
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientHeight : 1;
      if (!frame) current = target = el.scrollTop;
      target = Math.max(0, Math.min(max(), target + e.deltaY * unit));
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (!frame) current = target = el.scrollTop; // scrolled by keys, touch or scrollbar
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", onScroll);
    };
  }, [ref, enabled, resetKey]);
};

/* ─── Cards ───────────────────────────────────────────── */

const MediaEl = ({ m, alt, eager = false }: { m: Media; alt: string; eager?: boolean }) =>
  m.kind === "video" ? (
    <video src={m.poster ? m.src : `${m.src}#t=1`} poster={m.poster} controls playsInline preload="metadata" aria-label={alt} />
  ) : (
    <img src={m.src} alt={alt} loading={eager ? "eager" : "lazy"} draggable={false} />
  );

const Card = ({ item, onOpen }: { item: PlayItem; onOpen: () => void }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const video = () => ref.current?.querySelector("video");
  const isFilm = item.type === "film";
  const title = isFilm ? item.title : shortTitle(metaFor(item)?.title ?? item.id);

  return (
    <button
      ref={ref}
      type="button"
      className={`hv2-pcard${isFilm ? " hv2-pcard--film" : ""}`}
      onClick={onOpen}
      onMouseEnter={() => finePointer() && video()?.play().catch(() => {})}
      onMouseLeave={() => video()?.pause()}
      aria-label={isFilm ? `Play ${item.title}` : `Open ${title}`}
      aria-haspopup="dialog"
    >
      <span className="hv2-pcard__media" style={{ aspectRatio: String(cardRatio(isFilm ? item.ratio : item.coverRatio)) }}>
        {isFilm ? (
          <video
            src={item.poster ? item.video : `${item.video}#t=1`}
            poster={item.poster}
            muted
            loop
            playsInline
            preload={item.poster ? "none" : "metadata"}
            aria-hidden
          />
        ) : (
          <img
            src={item.cover.src}
            alt=""
            loading="lazy"
            draggable={false}
            style={{
              objectPosition: item.coverFocus,
              transform: item.coverZoom ? `scale(${item.coverZoom})` : undefined,
              transformOrigin: item.coverFocus,
            }}
          />
        )}
      </span>
      {isFilm && (
        <span className="hv2-pcard__tag" aria-hidden>
          {item.label}
        </span>
      )}
      <span className="hv2-pcard__overlay" aria-hidden>
        <span className="hv2-pcard__title">{title}</span>
        <span className="hv2-circle">{isFilm ? <Play size={12} fill="currentColor" /> : <Plus size={14} />}</span>
      </span>
    </button>
  );
};

/* ─── Modal content ───────────────────────────────────── */

const protoSrc = (p: Prototype) =>
  p.kind === "html"
    ? p.url
    : `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(`${p.url}&scaling=${p.fitWidth ? "scale-down-width" : "scale-down"}&content-scaling=fixed`)}`;

/* Clickable prototype. The player loads on request: a Figma embed is heavy and
   would otherwise start for every project the visitor only skims. */
const TryIt = ({ data, index, accentTitle }: { data: Interactive; index: number; accentTitle: string }) => {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const flow = data.flows[active] ?? data.flows[0];
  const many = data.flows.length > 1;

  return (
    <section className="hv2-proj__chapter hv2-try" aria-label="Try the prototype">
      <h3>
        <span>{String(index).padStart(2, "0")}</span>
        Try the prototype
      </h3>
      <p className="hv2-proj__note">{data.note}</p>
      <div className="hv2-try__stage">
        {many && (
          <div className="hv2-try__tabs" role="tablist" aria-label="Prototype flows">
            {data.flows.map((f, i) => (
              <button
                key={f.url}
                type="button"
                role="tab"
                aria-selected={i === active}
                className="hv2-try__tab"
                onClick={() => setActive(i)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
        <div className={`hv2-try__frame hv2-try__frame--${flow.device}`}>
          {loaded ? (
            <iframe
              key={flow.url}
              src={protoSrc(flow)}
              title={`${accentTitle}, ${flow.label} prototype`}
              allowFullScreen
              loading="lazy"
            />
          ) : (
            <button type="button" className="hv2-try__start" onClick={() => setLoaded(true)}>
              <span className="hv2-circle hv2-circle--lg" aria-hidden>
                <MousePointerClick size={20} />
              </span>
              <b>Load the prototype</b>
              <small>{many ? flow.label : flow.kind === "html" ? "Runs right here" : "Runs in Figma's player"}</small>
            </button>
          )}
        </div>
        <a href={flow.url} target="_blank" rel="noopener noreferrer" className="hv2-try__out">
          {flow.kind === "figma" ? "Open in Figma" : "Open in a new tab"} <ArrowUpRight size={14} />
        </a>
      </div>
    </section>
  );
};

const ProjectView = ({ item }: { item: ProjectItem }) => {
  const m = metaFor(item);
  if (!m) return null;
  const when = [m.duration, m.timeline].filter(Boolean).join(" · ");
  const facts = [
    { k: "Role", v: m.role },
    { k: "Type", v: [m.type, m.industry].filter(Boolean).join(" · ") },
    { k: "Timeline", v: when },
    { k: "Platforms", v: m.platforms },
  ].filter((f) => f.v);
  const links = (m.links ?? []).filter((l) => l.text && l.url);

  return (
    <div className="hv2-proj" style={{ "--accent": m.accentColor ?? "var(--rust)" } as React.CSSProperties}>
      <header className="hv2-proj__head">
        <span className="hv2-eyebrow">
          <i className="hv2-tick" aria-hidden />
          {item.eyebrow ?? "Side project"}
        </span>
        <h2>{m.title}</h2>
        {m.subtitle && <p className="hv2-proj__sub">{m.subtitle}</p>}
        {m.intro && <p className="hv2-proj__intro">{m.intro}</p>}
        <dl className="hv2-proj__facts">
          {facts.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
        {m.quote && <blockquote className="hv2-proj__quote">“{m.quote}”</blockquote>}
        <div className="hv2-actions">
          {item.slug ? (
            <Link to={caseHref(item.slug)} className="hv2-btn hv2-btn--sm">
              Read the full case study <ArrowUpRight size={16} />
            </Link>
          ) : item.primary ? (
            <a href={item.primary.href} target="_blank" rel="noopener noreferrer" className="hv2-btn hv2-btn--sm">
              {item.primary.text} <ArrowUpRight size={16} />
            </a>
          ) : null}
          {links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="hv2-btn hv2-btn--light hv2-btn--sm">
              {l.text} <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
      </header>

      {item.chapters.map((c, ci) => (
        <section key={c.title} className="hv2-proj__chapter" aria-label={c.title}>
          <h3>
            <span>{String(ci + 1).padStart(2, "0")}</span>
            {c.title}
          </h3>
          <p className="hv2-proj__note">{c.note}</p>
          <div className={`hv2-gallery${c.layout ? ` hv2-gallery--${c.layout}` : ""}`}>
            {c.media.map((md, i) => (
              <figure key={md.src}>
                <MediaEl m={md} alt={md.caption ?? `${shortTitle(m.title)}, ${c.title}, ${i + 1}`} eager={ci === 0 && i < 2} />
                {md.caption && <figcaption>{md.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      ))}

      {item.interactive && (
        <TryIt data={item.interactive} index={item.chapters.length + 1} accentTitle={shortTitle(m.title)} />
      )}
    </div>
  );
};

const FilmView = ({ item }: { item: FilmItem }) => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    // Opened by a click, so playback with sound is allowed.
    ref.current?.play().catch(() => {});
  }, [item.id]);
  return (
    <figure className="hv2-film">
      <div className="hv2-film__frame" style={{ aspectRatio: String(item.ratio) }}>
        <video ref={ref} key={item.id} src={item.video} poster={item.poster} controls playsInline preload="auto" />
      </div>
      <figcaption>
        <b>{item.title}</b>
        <span>{item.label}</span>
      </figcaption>
    </figure>
  );
};

/* ─── Modal ───────────────────────────────────────────── */

const Preview = ({ item, onClose, onStep }: { item: PlayItem | null; onClose: () => void; onStep: (dir: 1 | -1) => void }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const isFilm = item?.type === "film";

  useSmoothWheel(scrollerRef, !!item && !isFilm && !reduced, item?.id);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (item && !d.open) d.showModal();
    if (!item && d.open) d.close();
    document.documentElement.style.overflow = item ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [item]);

  useEffect(() => {
    scrollerRef.current?.scrollTo(0, 0);
  }, [item?.id]);

  return (
    <dialog
      ref={dialogRef}
      className={`hv2-preview${isFilm ? " hv2-preview--film" : ""}`}
      aria-label={item ? (item.type === "film" ? item.title : metaFor(item)?.title) : undefined}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === "VIDEO") return; // arrows seek inside the player
        if (e.key === "ArrowRight") onStep(1);
        if (e.key === "ArrowLeft") onStep(-1);
      }}
    >
      {item && (
        <>
          <article key={item.id} className="hv2-preview__panel">
            <button type="button" className="hv2-circle hv2-circle--lg hv2-preview__close" onClick={onClose} aria-label="Close preview">
              <X size={20} />
            </button>
            {item.type === "film" ? (
              <FilmView item={item} />
            ) : (
              <div ref={scrollerRef} className="hv2-preview__scroller">
                <ProjectView item={item} />
              </div>
            )}
          </article>
          <div className="hv2-preview__nav">
            <button type="button" className="hv2-circle hv2-circle--lg" onClick={() => onStep(-1)} aria-label="Previous">
              <ArrowLeft size={20} />
            </button>
            <button type="button" className="hv2-circle hv2-circle--lg" onClick={() => onStep(1)} aria-label="Next">
              <ArrowRight size={20} />
            </button>
          </div>
        </>
      )}
    </dialog>
  );
};

/* ─── Page ────────────────────────────────────────────── */

const PlaygroundV2 = () => {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + playItems.length) % playItems.length)),
    []
  );

  return (
    <div className="hv2">
      <V2Nav />

      <main>
        <section className="hv2-pgrid-page" aria-label="Side projects and AI films">
          <h1 className="hv2-sr">Playground</h1>
          <div className="hv2-pgrid">
            {playItems.map((item, i) => (
              <Card key={item.id} item={item} onOpen={() => setOpen(i)} />
            ))}
          </div>
        </section>
      </main>

      <V2Contact />

      <Preview item={open === null ? null : playItems[open]} onClose={() => setOpen(null)} onStep={step} />
    </div>
  );
};

export default PlaygroundV2;
