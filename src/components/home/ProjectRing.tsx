import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { PasswordProtectedProject } from "@/components/PasswordProtectedProject";
import { projects as projectData } from "@/data/projects";
import { lockedProjects } from "@/data/lockedProjects";
import type { ShelfProject } from "./ProjectShelf";
import { v1Path } from "@/lib/routes";

/* Case studies on a 3D ring. When the section scrolls into view the cards are dealt
   onto a small tilted ring, then the ring opens up around the viewer and keeps
   turning slowly. Drag (or swipe / shift-scroll) to turn it; hover a card to open it. */

type Pose = { radius: number; persp: number; push: number; y: number; tilt: number; roll: number; scale: number };

// A: the small dealt ring. B: the open ring, seen from inside.
const POSE_A: Pose = { radius: 290, persp: 1200, push: -360, y: 0, tilt: -24, roll: 14, scale: 0.5 };
const POSE_B: Pose = { radius: 830, persp: 760, push: 560, y: -50, tilt: 6, roll: 0, scale: 1.3 };

// Open-ring radius that leaves GAP (ring units) between neighbouring cards. Cards' edges
// touch at r0; the gap then grows by 2·sin(π/n) per unit of radius. The camera keeps the
// same distance to the front card (radius − push stays 270), so the view doesn't change.
const GAP = 26; // ≈ 20px on screen at desktop width, matching the AI playground cards
const openPose = (slots: number): Pose => {
  const half = (CARD_W * POSE_B.scale) / 2;
  const r0 = half / Math.tan(Math.PI / slots);
  const radius = r0 + GAP / (2 * Math.sin(Math.PI / slots));
  return { ...POSE_B, radius, push: radius - (POSE_B.radius - POSE_B.push) };
};

const CARD_W = 380;
const PAD = 8;
const LABEL = 32; // label row under the image on touch screens
const DEAL_MS = 1800;
const OPEN_MS = 1700;
const SPIN = 4; // degrees per second once open

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

// cubic-bezier(.5, 0, .15, 1), solved by bisection
const easeOpen = (() => {
  const bez = (s: number, p1: number, p2: number) => 3 * p1 * s * (1 - s) ** 2 + 3 * p2 * s * s * (1 - s) + s ** 3;
  return (x: number) => {
    let lo = 0;
    let hi = 1;
    let s = x;
    for (let i = 0; i < 20; i++) {
      s = (lo + hi) / 2;
      if (bez(s, 0.5, 0.15) < x) lo = s;
      else hi = s;
    }
    return bez(s, 0, 1);
  };
})();

const mix = (t: number, B: Pose): Pose => ({
  radius: lerp(POSE_A.radius, B.radius, t),
  persp: lerp(POSE_A.persp, B.persp, t),
  push: lerp(POSE_A.push, B.push, t),
  y: lerp(POSE_A.y, B.y, t),
  tilt: lerp(POSE_A.tilt, B.tilt, t),
  roll: lerp(POSE_A.roll, B.roll, t),
  scale: lerp(POSE_A.scale, B.scale, t * t),
});

// Where one card sits. `deal` runs 0→1; each card lands in turn, fanning out from the back.
const place = (angle: number, deal: number, pose: Pose, stagger = 0.3) => {
  const g = (((angle + 180) % 360) + 360) % 360;
  const s = g / 360;
  const h = clamp((deal - s * (1 - stagger)) / stagger);
  const c = 1 - (1 - h) ** 3;
  const yaw = -180 + g * c;
  const rad = (yaw * Math.PI) / 180;
  const r = pose.radius - (1 - c) * s * 24;
  return { x: -Math.sin(rad) * r, z: -Math.cos(rad) * r, yaw, appear: Math.min(1, h * 2.5) };
};

const RingCard = ({ project, duplicate }: { project: ShelfProject; duplicate: boolean }) => {
  const data = projectData[project.slug];
  const locked = lockedProjects[project.slug];
  const isLocked = (data?.isProtected ?? false) || !!locked;
  const accent = data?.accentColor ?? locked?.accentColor ?? "hsl(var(--primary))";
  const [name, ...rest] = project.title.split(", ");

  const face = (
    <>
      <div className="ring-face">
        <img src={project.image} alt="" draggable={false} />
        <b className="ring-tag">{name}</b>
        <div className="ring-over" aria-hidden style={{ "--ring-accent": accent } as React.CSSProperties}>
          <b>{name}</b>
          {rest.length > 0 && <i>{rest.join(", ")}</i>}
          {project.metric && <em>{project.metric}</em>}
          <strong>
            {isLocked ? "Unlock case study" : "Read case study"} <u>→</u>
          </strong>
        </div>
      </div>
      <div className="ring-back" aria-hidden>
        <img src={project.image} alt="" draggable={false} />
      </div>
    </>
  );

  const label = `${project.title}${isLocked ? " (locked)" : ""}`;
  return isLocked ? (
    <PasswordProtectedProject to={v1Path(`/projects/${project.slug}`)} className="ring-link">
      <span className="sr-only">{label}</span>
      {face}
    </PasswordProtectedProject>
  ) : (
    <Link to={v1Path(`/projects/${project.slug}`)} className="ring-link" aria-label={label} draggable={false} tabIndex={duplicate ? -1 : undefined}>
      {face}
    </Link>
  );
};

export const ProjectRing = ({ projects, slots: slotsProp }: { projects: ShelfProject[]; slots?: number }) => {
  // Each project twice, so the ring has no uneven repeats.
  const slots = slotsProp ?? projects.length * 2;
  const stageRef = useRef<HTMLDivElement>(null);
  const perspRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const items = Array.from({ length: slots }, (_, i) => projects[i % projects.length]);

  useEffect(() => {
    const stage = stageRef.current;
    const persp = perspRef.current;
    const ring = ringRef.current;
    if (!stage || !persp || !ring) return;

    const poseB = openPose(slots);
    const coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    let k = 1;
    const size = () => {
      const w = stage.clientWidth;
      k = w <= 760 ? Math.min(0.8, w / 560) : Math.max(0.4, Math.min(1.35, w / 1360));
      const h = (CARD_W - PAD * 2) * (9 / 16) + PAD * 2 + (coarse ? LABEL : 0);
      stage.style.setProperty("--ring-w", `${CARD_W}px`);
      stage.style.setProperty("--ring-h", `${h}px`);
      last.fill("");
    };

    let phase: "idle" | "deal" | "open" | "done" = "idle";
    let phaseStart = 0;
    let deal = 0;
    let open = 0;
    let angle = 0;
    let target = 0;
    let spin = SPIN;
    let hovering = false;
    let visible = false;
    let raf = 0;
    let prev = performance.now();
    const last: string[] = new Array(slots).fill("");
    let dragX: number | null = null;
    let moved = 0;

    size();

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      if (phase === "deal") {
        deal = clamp((now - phaseStart) / DEAL_MS);
        if (deal >= 1) {
          phase = "open";
          phaseStart = now;
        }
      } else if (phase === "open") {
        open = easeOpen(clamp((now - phaseStart) / OPEN_MS));
        if (now - phaseStart >= OPEN_MS) {
          phase = "done";
          stage.dataset.phase = "done";
        }
      }
      if (phase === "done" && dragX === null) {
        spin += ((hovering ? 0 : SPIN) - spin) * Math.min(1, dt * 4);
        target += spin * dt;
      }
      angle += (target - angle) * Math.min(1, dt * 7);

      const pose = mix(open, poseB);
      persp.style.perspective = `${pose.persp * k}px`;
      ring.style.transform = `translate3d(0,${pose.y * k}px,${pose.push * k}px) rotateZ(${pose.roll}deg) rotateX(${pose.tilt}deg)`;
      const scale = pose.scale * k;
      const cosTilt = Math.cos((pose.tilt * Math.PI) / 180);

      for (let i = 0; i < slots; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const p = place(wrap((i * 360) / slots + angle), deal, pose);
        const behind = pose.push + p.z * cosTilt > pose.persp * 0.45;
        const key = behind
          ? "hidden"
          : `translate3d(${(p.x * k).toFixed(1)}px,0,${(p.z * k).toFixed(1)}px) rotateY(${p.yaw.toFixed(2)}deg) scale(${scale.toFixed(3)})|${p.appear.toFixed(2)}`;
        if (last[i] === key) continue;
        last[i] = key;
        if (behind) {
          el.style.visibility = "hidden";
          continue;
        }
        const [transform, appear] = key.split("|");
        el.style.visibility = "";
        el.style.transform = transform;
        el.style.opacity = appear === "1.00" ? "" : appear;
      }

      if (visible) raf = requestAnimationFrame(frame);
    };

    const run = () => {
      if (!raf) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    // Start dealing once the ring is a third on screen; pause the loop while it is off screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && phase === "idle" && entry.intersectionRatio >= 0.3) {
          phase = "deal";
          phaseStart = performance.now();
          stage.dataset.phase = "deal";
        }
        if (visible) run();
      },
      { threshold: [0, 0.3] },
    );
    io.observe(stage);

    // Drag / swipe to turn
    const onDown = (e: PointerEvent) => {
      if (phase !== "done") return;
      dragX = e.clientX;
      moved = 0;
      stage.classList.add("is-drag");
    };
    const onMove = (e: PointerEvent) => {
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      dragX = e.clientX;
      moved += Math.abs(dx);
      target -= (dx * 0.12) / k;
      run();
    };
    const onUp = () => {
      dragX = null;
      stage.classList.remove("is-drag");
    };
    // A drag should not open the card it ends on
    const onClick = (e: MouseEvent) => {
      if (moved > 6 || phase !== "done") {
        e.preventDefault();
        e.stopPropagation();
      }
      moved = 0;
    };
    const onWheel = (e: WheelEvent) => {
      if (phase !== "done" || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      target += e.deltaX * 0.04;
      e.preventDefault();
      run();
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = true;
    };
    const onLeave = () => {
      hovering = false;
    };
    const onResize = () => {
      size();
      run();
    };

    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    stage.addEventListener("click", onClick, true);
    stage.addEventListener("wheel", onWheel, { passive: false });
    ring.addEventListener("pointerover", onEnter);
    ring.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("click", onClick, true);
      stage.removeEventListener("wheel", onWheel);
      ring.removeEventListener("pointerover", onEnter);
      ring.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, [slots, projects.length]);

  return (
    <div>
      <div ref={stageRef} className="ring-stage" data-phase="idle">
        <div ref={perspRef} className="ring-persp">
          <div ref={ringRef} className="ring-ring">
            {items.map((project, i) => (
              <div
                key={`${project.slug}-${i}`}
                ref={(el) => (cardRefs.current[i] = el)}
                className="ring-card keep-color"
                style={{ opacity: 0 }}
                aria-hidden={i >= projects.length || undefined}
              >
                <RingCard project={project} duplicate={i >= projects.length} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="ring-hint">
        <span className="hidden md:inline">Drag to turn the ring · hover a card to open it</span>
        <span className="md:hidden">Swipe to turn the ring · tap a card to open it</span>
      </p>
    </div>
  );
};
