import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play, RotateCcw, X } from "lucide-react";

/* A snake that roams the visible screen, steered by a floating direction pad.
   - The play area is the viewport on a grid; going off an edge wraps to the opposite side.
   - Eating a dot adds a segment and 10 points; every 5 dots it speeds up a little.
   - Biting its own body ends the game. Personal best is kept in this browser only.
   The canvas ignores the pointer, so the page stays fully usable while playing. */

type Point = { x: number; y: number };
type Status = "ready" | "running" | "paused" | "over";

const BEST_KEY = "snake-best";
const START_MS = 140;
const MIN_MS = 70;
const SPEED_STEP_MS = 6;
const HEADER_PX = 64;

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

export const SnakeGame = () => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(readBest);
  const [newBest, setNewBest] = useState(false);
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
    s.cols = Math.max(8, Math.floor(w / s.cell));
    s.rows = Math.max(8, Math.floor(h / s.cell));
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
      if (py < HEADER_PX) continue;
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
    const next = {
      x: (head.x + s.dir.x + s.cols) % s.cols,
      y: (head.y + s.dir.y + s.rows) % s.rows,
    };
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
      setStatusBoth("ready");
    };
  }, [open, layout, reset, step, draw, turn, primaryAction, setStatusBoth]);

  const hint =
    status === "ready" ? "Press any direction to start" :
    status === "paused" ? "Paused" :
    status === "over" ? (newBest ? "New best!" : "Game over") :
    "Arrow keys or WASD work too";

  const padButton = (dir: keyof typeof DIRS, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        turn(dir);
      }}
      onClick={() => turn(dir)}
      className="snake-pad__key"
    >
      {icon}
    </button>
  );

  return (
    <>
      {open && <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-40" />}

      <div className="fixed right-5 bottom-8 z-50">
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

            <div className="grid grid-cols-3 gap-1.5">
              <span />
              {padButton("up", "Up", <ChevronUp size={20} />)}
              <span />
              {padButton("left", "Left", <ChevronLeft size={20} />)}
              <button
                type="button"
                onClick={primaryAction}
                aria-label={status === "over" ? "Play again" : status === "running" ? "Pause" : "Start"}
                className="snake-pad__key snake-pad__key--main"
              >
                {status === "over" ? <RotateCcw size={18} /> : status === "running" ? <Pause size={18} /> : <Play size={18} />}
              </button>
              {padButton("right", "Right", <ChevronRight size={20} />)}
              <span />
              {padButton("down", "Down", <ChevronDown size={20} />)}
              <span />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Play snake"
            title="Play snake"
            className="snake-pad__toggle flex h-14 w-14 items-center justify-center rounded-full"
          >
            {/* Direction-pad glyph */}
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
              <path d="M9 2.5h6a1 1 0 0 1 1 1V8h4.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H16v4.5a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V16H3.5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1H8V3.5a1 1 0 0 1 1-1Z" opacity="0.9" />
              <circle cx="12" cy="12" r="2" fill="hsl(var(--primary))" />
            </svg>
          </button>
        )}
      </div>
    </>
  );
};
