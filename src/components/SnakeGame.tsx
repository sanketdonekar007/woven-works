import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play, RotateCcw, X } from "lucide-react";
import { useMediaQuery } from "@/components/home/shared";

/* A snake that roams the visible screen, steered by a floating direction pad.
   - The play area is the viewport on a grid, framed by a visible wall; hitting the wall ends the game.
   - Eating a dot adds a segment and 10 points; every 5 dots it speeds up a little.
   - Biting its own body also ends the game. Personal best is kept in this browser only.
   While playing, a blurred overlay hides the site and page scroll is locked. */

type Point = { x: number; y: number };
type Status = "ready" | "running" | "paused" | "over";

const BEST_KEY = "snake-best";
const START_MS = 140;
const WALL_INSET = 10; // px between the screen edge and the wall, so the wall is visible
const MIN_MS = 70;
const SPEED_STEP_MS = 6;

const DIRS: Record<string, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const KEYS: Record<string, keyof typeof DIRS> = {
  ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right",
};

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

type DirName = keyof typeof DIRS;

const STICK_RANGE = 36; // px the knob can travel from centre
const DEAD_ZONE = 12; // px of travel before a direction registers

/* Thumbstick: drag the knob (or press anywhere on the base) toward a direction.
   Only the dominant axis counts, so it always resolves to up, down, left or right. */
const Joystick = ({ onDir, nudge }: { onDir: (d: DirName) => void; nudge: { dir: DirName; at: number } | null }) => {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [active, setActive] = useState<DirName | null>(null);
  const lastDir = useRef<DirName | null>(null);

  const track = (e: React.PointerEvent) => {
    const r = baseRef.current?.getBoundingClientRect();
    if (!r) return;
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy);
    if (dist > STICK_RANGE) {
      dx = (dx / dist) * STICK_RANGE;
      dy = (dy / dist) * STICK_RANGE;
    }
    setKnob({ x: dx, y: dy });
    if (dist < DEAD_ZONE) return;
    const dir: DirName = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    if (dir !== lastDir.current) {
      lastDir.current = dir;
      setActive(dir);
      onDir(dir);
    }
  };

  const release = () => {
    setDragging(false);
    setKnob({ x: 0, y: 0 });
    setActive(null);
    lastDir.current = null;
  };

  // Keyboard steering tilts the knob briefly so the stick mirrors the keys.
  useEffect(() => {
    if (!nudge || dragging) return;
    const d = DIRS[nudge.dir];
    setKnob({ x: d.x * STICK_RANGE * 0.75, y: d.y * STICK_RANGE * 0.75 });
    setActive(nudge.dir);
    const t = window.setTimeout(() => {
      setKnob({ x: 0, y: 0 });
      setActive(null);
    }, 160);
    return () => window.clearTimeout(t);
  }, [nudge, dragging]);

  const mark = (dir: DirName, pos: string, icon: React.ReactNode) => (
    <span aria-hidden className={`snake-stick__mark ${pos}${active === dir ? " is-on" : ""}`}>{icon}</span>
  );

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Joystick: drag toward a direction to steer. Arrow keys also work."
      className="snake-stick"
      data-dragging={dragging || undefined}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        lastDir.current = null;
        track(e);
      }}
      onPointerMove={(e) => dragging && track(e)}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      {mark("up", "left-1/2 top-1.5 -translate-x-1/2", <ChevronUp size={16} />)}
      {mark("down", "left-1/2 bottom-1.5 -translate-x-1/2", <ChevronDown size={16} />)}
      {mark("left", "left-1.5 top-1/2 -translate-y-1/2", <ChevronLeft size={16} />)}
      {mark("right", "right-1.5 top-1/2 -translate-y-1/2", <ChevronRight size={16} />)}
      <span aria-hidden className="snake-stick__knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
};

export const SnakeGame = () => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readBest);
  const [newBest, setNewBest] = useState(false);
  const [nudge, setNudge] = useState<{ dir: DirName; at: number } | null>(null);
  const touch = useMediaQuery("(pointer: coarse)");
  const bestRef = useRef(best);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<Status>("ready");
  const g = useRef({
    snake: [] as Point[],
    dir: DIRS.right,
    queue: [] as Point[],
    food: { x: 0, y: 0 } as Point,
    cols: 0,
    rows: 0,
    cell: 24,
    ox: 0,
    oy: 0,
    eaten: 0,
    interval: START_MS,
    acc: 0,
    shakeUntil: 0,
  });

  const setStatusBoth = useCallback((s: Status) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  /* ── Grid & canvas sizing ─────────────────────────── */
  const layout = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const s = g.current;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.cell = w < 768 ? 28 : 24;
    s.cols = Math.max(8, Math.floor((w - WALL_INSET * 2) / s.cell));
    s.rows = Math.max(8, Math.floor((h - WALL_INSET * 2) / s.cell));
    s.ox = (w - s.cols * s.cell) / 2;
    s.oy = (h - s.rows * s.cell) / 2;
    // Keep everything on the grid after a resize.
    s.snake = s.snake.map((p) => ({ x: ((p.x % s.cols) + s.cols) % s.cols, y: ((p.y % s.rows) + s.rows) % s.rows }));
    s.food = { x: s.food.x % s.cols, y: s.food.y % s.rows };
  }, []);

  /* ── Food: a random free cell, clear of the nav bar and the pad ── */
  const spawnFood = useCallback(() => {
    const s = g.current;
    const pad = panelRef.current?.getBoundingClientRect();
    for (let tries = 0; tries < 500; tries++) {
      const p = { x: Math.floor(Math.random() * s.cols), y: Math.floor(Math.random() * s.rows) };
      const px = s.ox + p.x * s.cell;
      const py = s.oy + p.y * s.cell;
      if (pad && px + s.cell > pad.left - 8 && px < pad.right + 8 && py + s.cell > pad.top - 8 && py < pad.bottom + 8) continue;
      if (s.snake.some((q) => same(q, p))) continue;
      s.food = p;
      return;
    }
  }, []);

  const reset = useCallback(() => {
    const s = g.current;
    const cx = Math.floor(s.cols / 2);
    const cy = Math.floor(s.rows / 2);
    s.snake = [0, 1, 2, 3].map((i) => ({ x: cx - i, y: cy }));
    s.dir = DIRS.right;
    s.queue = [];
    s.eaten = 0;
    s.interval = START_MS;
    s.acc = 0;
    s.shakeUntil = 0;
    spawnFood();
    setScore(0);
    setStatusBoth("ready");
  }, [spawnFood, setStatusBoth]);

  const gameOver = useCallback(() => {
    const s = g.current;
    s.shakeUntil = performance.now() + 400;
    const final = s.eaten * 10;
    const beaten = final > bestRef.current;
    setNewBest(beaten);
    if (beaten) {
      bestRef.current = final;
      setBest(final);
      try {
        localStorage.setItem(BEST_KEY, String(final));
      } catch {
        /* storage blocked: keep it for this visit only */
      }
    }
    setStatusBoth("over");
  }, [setStatusBoth]);

  /* ── One move ─────────────────────────────────────── */
  const step = useCallback(() => {
    const s = g.current;
    if (s.queue.length) s.dir = s.queue.shift()!;
    const head = s.snake[0];
    const next = { x: head.x + s.dir.x, y: head.y + s.dir.y };
    // Wall: leaving the grid ends the game.
    if (next.x < 0 || next.y < 0 || next.x >= s.cols || next.y >= s.rows) {
      gameOver();
      return;
    }
    const grows = same(next, s.food);
    const body = grows ? s.snake : s.snake.slice(0, -1);
    if (body.some((p) => same(p, next))) {
      gameOver();
      return;
    }
    s.snake = [next, ...body];
    if (grows) {
      s.eaten += 1;
      setScore(s.eaten * 10);
      if (s.eaten % 5 === 0) s.interval = Math.max(MIN_MS, s.interval - SPEED_STEP_MS);
      spawnFood();
    }
  }, [gameOver, spawnFood]);

  /* ── Drawing ──────────────────────────────────────── */
  const draw = useCallback((now: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const s = g.current;
    const primary = `hsl(${getComputedStyle(document.documentElement).getPropertyValue("--primary").trim()})`;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if (now < s.shakeUntil) ctx.translate(Math.sin(now / 18) * 4, 0);

    // Wall around the play area; flashes when the game ends
    const hit = now < s.shakeUntil;
    ctx.strokeStyle = primary;
    ctx.globalAlpha = hit ? 1 : 0.45;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const bw = s.cols * s.cell + 4;
    const bh = s.rows * s.cell + 4;
    if (ctx.roundRect) ctx.roundRect(s.ox - 2, s.oy - 2, bw, bh, 10);
    else ctx.rect(s.ox - 2, s.oy - 2, bw, bh);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Food
    const fx = s.ox + s.food.x * s.cell + s.cell / 2;
    const fy = s.oy + s.food.y * s.cell + s.cell / 2;
    const pulse = 1 + Math.sin(now / 220) * 0.12;
    ctx.fillStyle = primary;
    ctx.shadowColor = primary;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(fx, fy, s.cell * 0.26 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake: solid head, body fading toward the tail
    const n = s.snake.length;
    s.snake.forEach((p, i) => {
      const x = s.ox + p.x * s.cell + 2;
      const y = s.oy + p.y * s.cell + 2;
      const size = s.cell - 4;
      ctx.globalAlpha = i === 0 ? 1 : 0.9 - (i / Math.max(n, 1)) * 0.55;
      ctx.fillStyle = primary;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, size, size, 6);
      else ctx.rect(x, y, size, size);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Eyes on the head, facing the direction of travel
    if (n) {
      const h = s.snake[0];
      const cx = s.ox + h.x * s.cell + s.cell / 2;
      const cy = s.oy + h.y * s.cell + s.cell / 2;
      const fwd = s.cell * 0.16;
      const side = s.cell * 0.18;
      ctx.fillStyle = "#111";
      for (const k of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + s.dir.x * fwd + s.dir.y * side * k, cy + s.dir.y * fwd + s.dir.x * side * k, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }, []);

  /* ── Steering ─────────────────────────────────────── */
  const turn = useCallback(
    (name: keyof typeof DIRS) => {
      const s = g.current;
      const d = DIRS[name];
      const st = statusRef.current;
      if (st === "over") return;
      if (st === "ready") {
        // First press starts the game; flip the snake if it asks to go backwards.
        if (same(d, { x: -s.dir.x, y: -s.dir.y })) s.snake.reverse();
        s.dir = d;
        s.queue = [];
        setStatusBoth("running");
        return;
      }
      if (st === "paused") setStatusBoth("running");
      const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
      if (same(d, last) || same(d, { x: -last.x, y: -last.y })) return;
      if (s.queue.length < 2) s.queue.push(d);
    },
    [setStatusBoth],
  );

  const primaryAction = useCallback(() => {
    const st = statusRef.current;
    if (st === "over") reset();
    else if (st === "running") setStatusBoth("paused");
    else setStatusBoth("running");
  }, [reset, setStatusBoth]);

  /* ── Open / close: set up the board and run the loop ── */
  useEffect(() => {
    if (!open) return;
    layout();
    reset();
    // Lock page scroll while playing (the site is hidden behind the overlay anyway).
    const html = document.documentElement;
    const prevOverflow = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const s = g.current;
      const dt = Math.min(250, now - last);
      last = now;
      if (statusRef.current === "running") {
        s.acc += dt;
        while (s.acc >= s.interval && statusRef.current === "running") {
          s.acc -= s.interval;
          step();
        }
      } else {
        s.acc = 0;
      }
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    const onResize = () => layout();
    const onVisibility = () => {
      if (document.hidden && statusRef.current === "running") setStatusBoth("paused");
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.code === "Escape") {
        setOpen(false);
        return;
      }
      const dir = KEYS[e.code];
      if (dir && statusRef.current !== "over") {
        e.preventDefault();
        turn(dir);
        setNudge({ dir, at: performance.now() });
      } else if (e.code === "Space" && t?.tagName !== "BUTTON") {
        e.preventDefault();
        primaryAction();
      }
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("keydown", onKey);
      [html.style.overflow, document.body.style.overflow] = prevOverflow;
      setStatusBoth("ready");
    };
  }, [open, layout, reset, step, draw, turn, primaryAction, setStatusBoth]);

  const hint =
    status === "ready" ? "Push the stick to start" :
    status === "paused" ? "Paused" :
    status === "over" ? (newBest ? "New best!" : "Game over") :
    (touch ? "Steer with the stick" : "Arrow keys or WASD work too");

  const action =
    status === "over" ? { label: "Play again", icon: <RotateCcw size={16} /> } :
    status === "running" ? { label: "Pause", icon: <Pause size={16} /> } :
    status === "paused" ? { label: "Resume", icon: <Play size={16} /> } :
    { label: "Start", icon: <Play size={16} /> };

  return (
    <>
      {open && (
        <>
          {/* Dims and blurs the site while playing; also swallows taps so nothing underneath is hit by accident. */}
          <div aria-hidden className="snake-overlay fixed inset-0 z-[60]" />
          <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[61]" />
        </>
      )}

      <div className={`fixed right-5 bottom-8 ${open ? "z-[62]" : "z-50"}`}>
        {open ? (
          <div ref={panelRef} className="snake-pad__panel w-[196px] rounded-[22px] p-3" role="group" aria-label="Snake game controls">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-[12px] uppercase tracking-[0.08em] snake-pad__muted">
                Score <b className="snake-pad__strong font-semibold tabular-nums">{score}</b>
              </span>
              <span className="text-[12px] uppercase tracking-[0.08em] snake-pad__muted">
                Best <b className="snake-pad__strong font-semibold tabular-nums">{best}</b>
              </span>
              <button type="button" aria-label="Close game" onClick={() => setOpen(false)} className="snake-pad__close">
                <X size={14} />
              </button>
            </div>
            <p aria-live="polite" className="mt-1 mb-2 px-1 text-[12px] snake-pad__muted">{hint}</p>

            <div className="flex justify-center py-1">
              <Joystick onDir={turn} nudge={nudge} />
            </div>

            <button type="button" onClick={primaryAction} className="snake-pad__action mt-3">
              {action.icon}
              {action.label}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Play snake"
            title="Play snake"
            className="snake-pad__toggle flex h-14 w-14 items-center justify-center rounded-full"
          >
            {/* Snake glyph: the in-game snake in miniature, chasing a dot */}
            <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
              <rect x="2" y="15" width="4.4" height="4.4" rx="1.3" fill="currentColor" opacity="0.4" />
              <rect x="7" y="15" width="4.4" height="4.4" rx="1.3" fill="currentColor" opacity="0.55" />
              <rect x="12" y="15" width="4.4" height="4.4" rx="1.3" fill="currentColor" opacity="0.7" />
              <rect x="12" y="10" width="4.4" height="4.4" rx="1.3" fill="currentColor" opacity="0.85" />
              <rect x="12" y="5" width="4.4" height="4.4" rx="1.3" fill="currentColor" />
              <rect x="17" y="5" width="4.6" height="4.6" rx="1.4" fill="hsl(var(--primary))" />
              <circle cx="20.2" cy="6.6" r="0.75" fill="#111" />
              <circle cx="19.6" cy="17.2" r="1.7" fill="hsl(var(--primary))" />
            </svg>
          </button>
        )}
      </div>
    </>
  );
};
