import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, X } from "lucide-react";
import { V2Footer, V2Nav } from "@/components/v2/V2Chrome";
import { playItems, type Media, type PlayItem } from "@/data/playgroundV2";
import "@/styles/home-v2.css";

/* v2 playground: a masonry wall of work and experiments. Each card opens a
   modal with that set's screens in a scrolling two-column gallery. */

const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* Small per-card size variation so the columns feel hand-placed, not gridded. */
const scaleFor = (i: number) => 0.9 + ((i * 37) % 8) / 100;

const MediaEl = ({ m, alt, eager = false, controls = false }: { m: Media; alt: string; eager?: boolean; controls?: boolean }) =>
  m.kind === "video" ? (
    <video
      src={m.poster ? m.src : `${m.src}#t=1`}
      poster={m.poster}
      muted={!controls}
      loop={!controls}
      playsInline
      controls={controls}
      // Without a poster, load metadata so the card shows a frame from 1s in.
      preload={controls || !m.poster ? "metadata" : "none"}
      aria-label={alt}
    />
  ) : (
    <img src={m.src} alt={alt} loading={eager ? "eager" : "lazy"} draggable={false} />
  );

/* ─── Card ────────────────────────────────────────────── */

const Card = ({ item, index, onOpen }: { item: PlayItem; index: number; onOpen: () => void }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const video = () => ref.current?.querySelector("video");

  return (
    <button
      ref={ref}
      type="button"
      className="hv2-pcard"
      style={{ "--card-scale": scaleFor(index) } as React.CSSProperties}
      onClick={onOpen}
      onMouseEnter={() => finePointer() && video()?.play().catch(() => {})}
      onMouseLeave={() => video()?.pause()}
      aria-label={`Open ${item.title}`}
      aria-haspopup="dialog"
    >
      <span className="hv2-pcard__media">
        <MediaEl m={item.cover} alt="" />
      </span>
      <span className="hv2-pcard__overlay" aria-hidden>
        <span className="hv2-pcard__title">{item.title}</span>
        <span className="hv2-circle">
          <Plus size={14} />
        </span>
      </span>
    </button>
  );
};

/* ─── Modal with a scrolling gallery ──────────────────── */

const Preview = ({
  item,
  onClose,
  onStep,
}: {
  item: PlayItem | null;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (item && !d.open) d.showModal();
    if (!item && d.open) d.close();
    // Keep the page behind still while the preview is open.
    document.documentElement.style.overflow = item ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [item]);

  // A new set starts at the top of the scroller.
  useEffect(() => {
    scrollerRef.current?.scrollTo(0, 0);
  }, [item?.id]);

  return (
    <dialog
      ref={dialogRef}
      className="hv2-preview"
      aria-label={item?.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onStep(1);
        if (e.key === "ArrowLeft") onStep(-1);
      }}
    >
      {item && (
        <>
          <article className="hv2-preview__panel">
            <button type="button" className="hv2-circle hv2-circle--lg hv2-preview__close" onClick={onClose} aria-label="Close preview">
              <X size={20} />
            </button>
            <div ref={scrollerRef} className="hv2-preview__scroller">
              <header className="hv2-preview__head">
                <h2>{item.title}</h2>
                {item.caseStudy && (
                  <Link to={`/projects/${item.caseStudy}`} className="hv2-btn hv2-btn--light hv2-btn--sm">
                    Read the case study <ArrowUpRight size={16} />
                  </Link>
                )}
              </header>
              <div className={`hv2-gallery${item.gallery.length === 1 ? " hv2-gallery--single" : ""}`}>
                {item.gallery.map((m, i) => (
                  <figure key={m.src}>
                    <MediaEl m={m} alt={`${item.title}, image ${i + 1}`} eager={i < 4} controls={m.kind === "video"} />
                  </figure>
                ))}
              </div>
            </div>
          </article>
          <div className="hv2-preview__nav">
            <button type="button" className="hv2-circle hv2-circle--lg" onClick={() => onStep(-1)} aria-label="Previous project">
              <ArrowLeft size={20} />
            </button>
            <button type="button" className="hv2-circle hv2-circle--lg" onClick={() => onStep(1)} aria-label="Next project">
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
        <section className="hv2-pgrid-page" aria-label="Design work and experiments">
          <h1 className="hv2-sr">Playground</h1>
          <div className="hv2-pgrid">
            {playItems.map((item, i) => (
              <Card key={item.id} item={item} index={i} onOpen={() => setOpen(i)} />
            ))}
          </div>
        </section>
      </main>

      <V2Footer />

      <Preview item={open === null ? null : playItems[open]} onClose={() => setOpen(null)} onStep={step} />
    </div>
  );
};

export default PlaygroundV2;
