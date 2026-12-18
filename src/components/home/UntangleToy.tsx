import { useCallback, useEffect, useRef, useState } from "react";
import { Shuffle, Sparkles } from "lucide-react";
import { useMediaQuery, useReducedMotion } from "./shared";

/* Hero toy: six workflow steps start tangled. Drag them about, then press
   "Untangle" and they snap into one clear flow — the job, in miniature. */

const STEPS = ["Request", "Review", "Approve", "Process", "Notify", "Done"];

type Pos = { x: number; y: number; r: number };

// Scattered so the connecting lines cross each other.
const MESSY: Pos[] = [
  { x: 64, y: 30, r: -8 },
  { x: 18, y: 72, r: 6 },
  { x: 86, y: 70, r: -5 },
  { x: 36, y: 28, r: 9 },
  { x: 54, y: 76, r: -11 },
  { x: 13, y: 30, r: 4 },
];

const ordered = (narrow: boolean): Pos[] =>
  narrow
    ? STEPS.map((_, i) => ({ x: i < 3 ? 20 + i * 30 : 80 - (i - 3) * 30, y: i < 3 ? 30 : 72, r: 0 }))
    : STEPS.map((_, i) => ({ x: 9 + i * 16.4, y: 50, r: 0 }));

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const UntangleToy = () => {
  const narrow = useMediaQuery("(max-width: 640px)");
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos[]>(MESSY);
  const [tidy, setTidy] = useState(false);
  const [dragging, setDragging] = useState<number | null>(null);
  const touched = useRef(false);

  const untangle = useCallback(() => {
    setPos(ordered(narrow));
    setTidy(true);
  }, [narrow]);

  const shuffle = () => {
    touched.current = true;
    setPos(MESSY.map((p) => ({ x: clamp(p.x + (Math.random() * 16 - 8), 10, 90), y: clamp(p.y + (Math.random() * 16 - 8), 22, 78), r: p.r })));
    setTidy(false);
  };

  // Untangle once by itself, unless the visitor got there first.
  useEffect(() => {
    if (reduced) {
      untangle();
      return;
    }
    const id = window.setTimeout(() => !touched.current && untangle(), 2200);
    return () => window.clearTimeout(id);
  }, [reduced, untangle]);

  // Keep the tidy layout right when the panel switches between one row and two.
  useEffect(() => {
    if (tidy) setPos(ordered(narrow));
  }, [narrow, tidy]);

  const onPointerDown = (i: number) => (e: React.PointerEvent) => {
    touched.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(i);
    setTidy(false);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragging === null || !panelRef.current) return;
    const r = panelRef.current.getBoundingClientRect();
    const x = clamp(((e.clientX - r.left) / r.width) * 100, 8, 92);
    const y = clamp(((e.clientY - r.top) / r.height) * 100, 18, 82);
    setPos((prev) => prev.map((p, i) => (i === dragging ? { ...p, x, y } : p)));
  };

  const onKey = (i: number) => (e: React.KeyboardEvent) => {
    const step = 4;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    touched.current = true;
    setTidy(false);
    setPos((prev) => prev.map((p, j) => (j === i ? { ...p, x: clamp(p.x + d[0], 8, 92), y: clamp(p.y + d[1], 18, 82) } : p)));
  };

  return (
    <div className="untangle keep-color w-full max-w-[640px]">
      <div
        ref={panelRef}
        className={`untangle__panel relative ${narrow ? "h-[190px]" : "h-[150px]"}`}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(null)}
        onPointerCancel={() => setDragging(null)}
        data-tidy={tidy || undefined}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {pos.slice(1).map((p, i) => (
            <line
              key={i}
              x1={pos[i].x}
              y1={pos[i].y}
              x2={p.x}
              y2={p.y}
              className="untangle__line"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {pos.map((p, i) => (
          <button
            key={STEPS[i]}
            type="button"
            aria-label={`${STEPS[i]}, step ${i + 1} of ${STEPS.length}. Use arrow keys to move.`}
            className={`untangle__chip absolute ${dragging === i ? "is-dragging" : ""} ${i === STEPS.length - 1 ? "is-last" : ""}`}
            style={{ left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%, -50%) rotate(${p.r}deg)` }}
            onPointerDown={onPointerDown(i)}
            onKeyDown={onKey(i)}
          >
            <span className="untangle__num">{i + 1}</span>
            {STEPS[i]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 px-1">
        <p className="text-[13px] font-light text-white/45">
          {tidy ? "One clear flow. Drag a step to mess it up again." : "Drag the steps around, then untangle them."}
        </p>
        <button
          type="button"
          onClick={tidy ? shuffle : untangle}
          className="untangle__btn inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium"
        >
          {tidy ? <Shuffle size={14} /> : <Sparkles size={14} />}
          {tidy ? "Tangle" : "Untangle"}
        </button>
      </div>
    </div>
  );
};
