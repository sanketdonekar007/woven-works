import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
    Armchair, Footprints, Bike, Zap,
    Scale, Dumbbell, HeartPulse, Sparkles, Droplet, BedDouble, ShieldPlus,
    Leaf, Sprout, Fish, Egg, Drumstick, WheatOff, MilkOff, Salad, Ban,
    ArrowLeft, X, RotateCcw, Hand, Vibrate, Pointer, Fingerprint,
} from "lucide-react";

/*
 * SnackHack · Personalisation (profile assessment) prototype.
 * Screens follow the UI page of the SnackHack Figma file (Age, Weight, Lifestyle,
 * Health Goals, Diet, Allergies). Every animation is driven by taps, drags and
 * selection state, so it behaves the same on touch screens where hover never fires.
 * Hover lift is added only for devices that report a fine pointer.
 */

const CSS = `
.shp-root{--acc:#FF6B01;--acc-soft:#FFF1E6;--ink:#1F1F1F;--muted:#6E6A66;--line:#ECE6DE;--paper:#FFFCF7}
.shp-press{position:relative;overflow:hidden;-webkit-tap-highlight-color:transparent;touch-action:manipulation;
  transition:transform 200ms cubic-bezier(.3,.7,.4,1),background-color 200ms,border-color 200ms,color 200ms,box-shadow 200ms}
.shp-press[data-pressed="true"]{transform:scale(.95);transition-duration:90ms}
@media (hover:hover) and (pointer:fine){
  .shp-lift:hover{transform:translateY(-2px);box-shadow:0 10px 22px -12px rgba(255,107,1,.55)}
  .shp-lift[data-pressed="true"]{transform:scale(.95)}
}
.shp-ripple{position:absolute;border-radius:9999px;background:currentColor;opacity:.2;transform:scale(0);pointer-events:none;animation:shp-ripple 560ms ease-out forwards}
@keyframes shp-ripple{to{transform:scale(1);opacity:0}}
.is-selected .shp-icon{animation:shp-pop 440ms cubic-bezier(.3,1.6,.5,1)}
@keyframes shp-pop{40%{transform:scale(1.3) rotate(-8deg)}100%{transform:scale(1)}}
.shp-box{transition:background-color 180ms,border-color 180ms}
.is-selected .shp-box{animation:shp-pop 380ms cubic-bezier(.3,1.6,.5,1)}
.shp-check path{stroke-dasharray:20;stroke-dashoffset:20;transition:stroke-dashoffset 240ms ease 80ms}
.is-selected .shp-check path{stroke-dashoffset:0}
.shp-chip-in{animation:shp-chip-in 300ms cubic-bezier(.3,1.5,.5,1)}
@keyframes shp-chip-in{from{opacity:0;transform:scale(.4) translateY(8px)}}
.shp-chip-out{animation:shp-chip-out 180ms ease-in forwards}
@keyframes shp-chip-out{to{opacity:0;transform:scale(.4)}}
.shp-step-fwd{animation:shp-in-fwd 380ms cubic-bezier(.2,.8,.2,1)}
.shp-step-back{animation:shp-in-back 380ms cubic-bezier(.2,.8,.2,1)}
@keyframes shp-in-fwd{from{opacity:0;transform:translateX(32px)}}
@keyframes shp-in-back{from{opacity:0;transform:translateX(-32px)}}
.shp-shake{animation:shp-shake 420ms ease}
@keyframes shp-shake{20%{transform:translateX(-7px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(2px)}}
.shp-bump{display:inline-block;animation:shp-bump 200ms ease-out}
@keyframes shp-bump{from{transform:translateY(6px);opacity:.5}}
.shp-draw{stroke-dasharray:64;stroke-dashoffset:64;animation:shp-draw 560ms 180ms ease forwards}
@keyframes shp-draw{to{stroke-dashoffset:0}}
.shp-ring{animation:shp-ring 520ms cubic-bezier(.3,1.5,.5,1) both}
@keyframes shp-ring{from{transform:scale(.3);opacity:0}}
.shp-rise{animation:shp-rise 440ms cubic-bezier(.2,.8,.2,1) both}
@keyframes shp-rise{from{opacity:0;transform:translateY(12px)}}
.shp-noscroll{scrollbar-width:none}
.shp-noscroll::-webkit-scrollbar{display:none}
.shp-wheel-item{transition:transform 160ms ease,opacity 160ms ease,color 160ms ease}
@media (prefers-reduced-motion:reduce){
  .shp-root *,.shp-root *::before,.shp-root *::after{animation:none!important;transition-duration:1ms!important}
  .shp-check path,.shp-draw{stroke-dashoffset:0!important}
}
`;

const tick = (ms = 6) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try { navigator.vibrate(ms); } catch { /* unsupported */ }
    }
};

/* ── Pressable: press-scale + ripple from the touch point; no hover needed ── */
type PressableProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { haptic?: boolean };
const Pressable = ({ className = "", children, onPointerDown, haptic = true, ...rest }: PressableProps) => {
    const [pressed, setPressed] = useState(false);
    const [ripples, setRipples] = useState<{ id: number; x: number; y: number; s: number }[]>([]);
    const release = () => setPressed(false);
    return (
        <button
            type="button"
            {...rest}
            data-pressed={pressed}
            className={`shp-press ${className}`}
            onPointerDown={(e) => {
                setPressed(true);
                const r = e.currentTarget.getBoundingClientRect();
                const s = Math.max(r.width, r.height) * 2.2;
                const id = performance.now();
                setRipples((p) => [...p, { id, x: e.clientX - r.left - s / 2, y: e.clientY - r.top - s / 2, s }]);
                window.setTimeout(() => setRipples((p) => p.filter((q) => q.id !== id)), 600);
                if (haptic) tick();
                onPointerDown?.(e);
            }}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
        >
            {children}
            {ripples.map((r) => (
                <span key={r.id} aria-hidden className="shp-ripple" style={{ left: r.x, top: r.y, width: r.s, height: r.s }} />
            ))}
        </button>
    );
};

/* ── Drag-to-scroll for mouse users (touch scrolls natively) ── */
function useDragScroll(ref: React.RefObject<HTMLDivElement>, axis: "x" | "y", step: number) {
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        let dragging = false;
        let start = 0;
        let startScroll = 0;
        const pos = (e: PointerEvent) => (axis === "x" ? e.clientX : e.clientY);
        const down = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            dragging = true;
            start = pos(e);
            startScroll = axis === "x" ? el.scrollLeft : el.scrollTop;
            el.style.scrollSnapType = "none";
            el.style.cursor = "grabbing";
        };
        const move = (e: PointerEvent) => {
            if (!dragging) return;
            const d = pos(e) - start;
            if (axis === "x") el.scrollLeft = startScroll - d;
            else el.scrollTop = startScroll - d;
        };
        const up = () => {
            if (!dragging) return;
            dragging = false;
            el.style.cursor = "";
            const cur = axis === "x" ? el.scrollLeft : el.scrollTop;
            const target = Math.round(cur / step) * step;
            el.scrollTo({ [axis === "x" ? "left" : "top"]: target, behavior: "smooth" });
            window.setTimeout(() => { el.style.scrollSnapType = ""; }, 350);
        };
        const wheel = (e: WheelEvent) => {
            if (axis !== "x" || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
            e.preventDefault();
            el.scrollLeft += e.deltaY;
        };
        el.addEventListener("pointerdown", down);
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        el.addEventListener("wheel", wheel, { passive: false });
        return () => {
            el.removeEventListener("pointerdown", down);
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            el.removeEventListener("wheel", wheel);
        };
    }, [ref, axis, step]);
}

/* ── Data (labels from the Figma screens) ── */
const LIFESTYLES: { id: string; label: string; desc: string; Icon: LucideIcon }[] = [
    { id: "sedentary", label: "Sedentary", desc: "Mostly sitting, little exercise", Icon: Armchair },
    { id: "light", label: "Light", desc: "Walks or light activity a few days a week", Icon: Footprints },
    { id: "moderate", label: "Moderate", desc: "Workouts 3 to 5 days a week", Icon: Bike },
    { id: "high", label: "High", desc: "Intense training most days", Icon: Zap },
];
const GOALS: { id: string; label: string; Icon: LucideIcon }[] = [
    { id: "weight", label: "Weight Loss", Icon: Scale },
    { id: "muscle", label: "Muscle Gain", Icon: Dumbbell },
    { id: "heart", label: "Heart Health", Icon: HeartPulse },
    { id: "wellness", label: "General Wellness", Icon: Sparkles },
    { id: "diabetes", label: "Diabetes Management", Icon: Droplet },
    { id: "sleep", label: "Better Sleep", Icon: BedDouble },
    { id: "immunity", label: "Strengthen Immunity", Icon: ShieldPlus },
];
const DIETS: { id: string; label: string; Icon: LucideIcon }[] = [
    { id: "vegetarian", label: "Vegetarian", Icon: Leaf },
    { id: "vegan", label: "Vegan", Icon: Sprout },
    { id: "pescatarian", label: "Pescatarian", Icon: Fish },
    { id: "keto", label: "Keto", Icon: Egg },
    { id: "paleo", label: "Paleo", Icon: Drumstick },
    { id: "glutenfree", label: "Gluten-free", Icon: WheatOff },
    { id: "dairyfree", label: "Dairy-free", Icon: MilkOff },
    { id: "lowcarb", label: "Low-carb", Icon: Salad },
    { id: "none", label: "None", Icon: Ban },
];
const ALLERGENS = [
    "Peanuts", "Tree nuts", "Milk", "Eggs", "Wheat", "Fish", "Shellfish", "Sesame", "Mustard",
    "Celery", "Chocolate", "Lupin", "Corn", "Strawberries", "Tomato", "Citrus Fruits", "Bananas",
    "Artificial Food Coloring",
];

const STEPS = ["Age", "Weight", "Lifestyle", "Health goals", "Diet", "Allergies"] as const;

/* ── Age wheel ── */
const AGE_MIN = 13;
const AGE_MAX = 80;
const ITEM_H = 56;

const AgeWheel = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => {
    const ref = useRef<HTMLDivElement>(null);
    const last = useRef(value);
    useDragScroll(ref, "y", ITEM_H);
    useLayoutEffect(() => {
        if (ref.current) ref.current.scrollTop = (value - AGE_MIN) * ITEM_H;
        // position once on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const go = (v: number) => ref.current?.scrollTo({ top: (v - AGE_MIN) * ITEM_H, behavior: "smooth" });
    const onScroll = () => {
        const el = ref.current;
        if (!el) return;
        const v = Math.min(AGE_MAX, Math.max(AGE_MIN, AGE_MIN + Math.round(el.scrollTop / ITEM_H)));
        if (v !== last.current) { last.current = v; tick(4); onChange(v); }
    };
    const ages = Array.from({ length: AGE_MAX - AGE_MIN + 1 }, (_, i) => AGE_MIN + i);
    return (
        <div className="relative mx-auto w-full" style={{ height: ITEM_H * 5 }}>
            <div aria-hidden className="absolute left-1/2 -translate-x-1/2 rounded-[22px] border"
                style={{ top: ITEM_H * 2 - 6, height: ITEM_H + 12, width: 120, background: "var(--acc-soft)", borderColor: "#FFC9A3" }} />
            <div
                ref={ref}
                role="slider"
                tabIndex={0}
                aria-label="Age"
                aria-valuemin={AGE_MIN}
                aria-valuemax={AGE_MAX}
                aria-valuenow={value}
                onScroll={onScroll}
                onKeyDown={(e) => {
                    if (e.key === "ArrowUp") { e.preventDefault(); go(Math.max(AGE_MIN, value - 1)); }
                    if (e.key === "ArrowDown") { e.preventDefault(); go(Math.min(AGE_MAX, value + 1)); }
                }}
                className="shp-noscroll relative h-full overflow-y-auto overscroll-contain outline-none cursor-grab focus-visible:ring-2 focus-visible:ring-[var(--acc)] rounded-2xl"
                style={{ scrollSnapType: "y mandatory", paddingTop: ITEM_H * 2, paddingBottom: ITEM_H * 2 }}
            >
                {ages.map((a) => {
                    const d = Math.abs(a - value);
                    const scale = d === 0 ? 1 : d === 1 ? 0.62 : 0.4;
                    const opacity = d === 0 ? 1 : d === 1 ? 0.6 : d === 2 ? 0.25 : 0.1;
                    return (
                        <div key={a} onClick={() => go(a)} className="flex items-center justify-center select-none" style={{ height: ITEM_H, scrollSnapAlign: "center" }}>
                            <span className="shp-wheel-item font-bold leading-none tabular-nums"
                                style={{ fontSize: 62, transform: `scale(${scale})`, opacity, color: d === 0 ? "var(--acc)" : "#4A4744" }}>
                                {a}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* ── Weight ruler ── */
const TICK_W = 10;
const RANGE = { kg: [30, 200], lbs: [66, 440] } as const;

const WeightRuler = ({ unit, value, onChange }: { unit: "kg" | "lbs"; value: number; onChange: (v: number) => void }) => {
    const ref = useRef<HTMLDivElement>(null);
    const last = useRef(value);
    const [min, max] = RANGE[unit];
    useDragScroll(ref, "x", TICK_W);
    useLayoutEffect(() => {
        if (ref.current) ref.current.scrollLeft = (value - min) * TICK_W;
        last.current = value;
        // re-position when the unit flips
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [unit]);
    const onScroll = () => {
        const el = ref.current;
        if (!el) return;
        const v = Math.min(max, Math.max(min, min + Math.round(el.scrollLeft / TICK_W)));
        if (v !== last.current) { last.current = v; tick(3); onChange(v); }
    };
    const go = (v: number) => ref.current?.scrollTo({ left: (v - min) * TICK_W, behavior: "smooth" });
    const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);
    return (
        <div className="relative -mx-5">
            <div aria-hidden className="absolute left-1/2 -translate-x-1/2 top-0 z-10 w-[6px] h-[64px] rounded-full"
                style={{ background: "var(--acc)", boxShadow: "0 0 14px rgba(255,107,1,.55)" }} />
            <div
                ref={ref}
                role="slider"
                tabIndex={0}
                aria-label={`Weight in ${unit}`}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={value}
                onScroll={onScroll}
                onKeyDown={(e) => {
                    if (e.key === "ArrowLeft") { e.preventDefault(); go(Math.max(min, value - 1)); }
                    if (e.key === "ArrowRight") { e.preventDefault(); go(Math.min(max, value + 1)); }
                }}
                className="shp-noscroll flex overflow-x-auto overscroll-contain outline-none cursor-grab focus-visible:ring-2 focus-visible:ring-[var(--acc)] rounded-xl"
                style={{ scrollSnapType: "x mandatory", paddingLeft: "calc(50% - 5px)", paddingRight: "calc(50% - 5px)",
                    maskImage: "linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)", WebkitMaskImage: "linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)" }}
            >
                {ticks.map((t) => {
                    const major = t % 10 === 0;
                    const mid = t % 5 === 0;
                    return (
                        <div key={t} className="flex-none flex flex-col items-center select-none" style={{ width: TICK_W, scrollSnapAlign: "center" }}>
                            <div className="w-[2px] rounded-full" style={{ height: major ? 40 : mid ? 30 : 18, marginTop: major ? 12 : mid ? 17 : 23, background: major ? "#5C5854" : "#C9C3BC" }} />
                            <span className="h-5 mt-2 text-[11px] tabular-nums whitespace-nowrap" style={{ color: "#5C5854", visibility: major ? "visible" : "hidden" }}>{t}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* ── Small shared bits ── */
const Checkbox = () => (
    <span className="shp-box flex-none grid place-items-center w-[22px] h-[22px] rounded-[7px] border-[1.5px] border-[#D6CFC7] bg-white [.is-selected_&]:bg-[var(--acc)] [.is-selected_&]:border-[var(--acc)]">
        <svg className="shp-check" width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path d="M2.5 7.5l3 3 6-7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </span>
);

const StepTitle = ({ title, sub }: { title: string; sub?: string }) => (
    <div className="text-center mb-6 px-2">
        <h3 className="text-[23px] leading-[1.2] font-semibold tracking-[-0.01em]" style={{ color: "var(--ink)" }}>{title}</h3>
        {sub && <p className="mt-2 text-[13.5px] leading-snug" style={{ color: "var(--muted)" }}>{sub}</p>}
    </div>
);

/* ── Prototype ── */
type Profile = { age: number; unit: "kg" | "lbs"; weight: number; lifestyle: string | null; goals: string[]; diet: string[]; allergies: string[] };
const START: Profile = { age: 25, unit: "kg", weight: 62, lifestyle: null, goals: [], diet: [], allergies: [] };

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const SnackPhone = ({ accentColor }: { accentColor: string }) => {
    const [step, setStep] = useState(0);
    const [dir, setDir] = useState<"fwd" | "back">("fwd");
    const [p, setP] = useState<Profile>(START);
    const [nudge, setNudge] = useState(0);
    const [leaving, setLeaving] = useState<string[]>([]);

    const blocked =
        (step === 2 && !p.lifestyle) ||
        (step === 3 && p.goals.length === 0) ||
        (step === 4 && p.diet.length === 0);

    const next = () => {
        if (blocked) { setNudge((n) => n + 1); tick(30); return; }
        setNudge(0);
        setDir("fwd");
        setStep((s) => Math.min(STEPS.length, s + 1));
    };
    const back = () => { setNudge(0); setDir("back"); setStep((s) => Math.max(0, s - 1)); };
    const restart = () => { setNudge(0); setP(START); setDir("back"); setStep(0); };

    const removeAllergen = useCallback((a: string) => {
        setLeaving((l) => [...l, a]);
        window.setTimeout(() => {
            setP((q) => ({ ...q, allergies: q.allergies.filter((x) => x !== a) }));
            setLeaving((l) => l.filter((x) => x !== a));
        }, 170);
    }, []);

    const done = step === STEPS.length;
    const hint = step === 2 ? "Pick one to continue" : step === 3 ? "Select at least one goal" : step === 4 ? "Pick a diet, or None" : "";

    return (
        <div className="shp-root relative mx-auto w-[340px] max-w-full h-[720px] rounded-[48px] p-[10px] bg-[#141414] shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] ring-1 ring-white/10"
            style={{ ["--acc" as string]: accentColor }}>
            <div className="relative h-full w-full rounded-[38px] overflow-hidden flex flex-col" style={{ background: "var(--paper)", color: "var(--ink)" }}>
                {/* status bar */}
                <div className="flex items-center justify-between px-7 pt-3 text-[12px] font-semibold">
                    <span>9:41</span>
                    <span className="absolute left-1/2 -translate-x-1/2 top-2 w-[92px] h-[24px] rounded-full bg-[#141414]" aria-hidden />
                    <span className="flex items-center gap-1" aria-hidden>
                        <span className="w-4 h-[9px] rounded-[2px] border border-current relative"><span className="absolute inset-[1px] right-[3px] bg-current rounded-[1px]" /></span>
                    </span>
                </div>

                {/* header: back + progress */}
                {!done && (
                    <div className="flex items-center gap-3 px-5 pt-5">
                        <Pressable aria-label="Previous question" onClick={back} disabled={step === 0}
                            className="shp-lift grid place-items-center w-9 h-9 rounded-full disabled:opacity-30" style={{ color: "var(--ink)" }}>
                            <ArrowLeft size={20} />
                        </Pressable>
                        <div className="flex-1 flex gap-1.5" aria-label={`Question ${step + 1} of ${STEPS.length}`} role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
                            {STEPS.map((s, i) => (
                                <span key={s} className="h-[4px] flex-1 rounded-full overflow-hidden bg-[#EFE8E0]">
                                    <span className="block h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: i <= step ? "100%" : "0%", background: "var(--acc)" }} />
                                </span>
                            ))}
                        </div>
                        <span className="w-9 text-right text-[11px] tabular-nums" style={{ color: "var(--muted)" }}>{step + 1}/{STEPS.length}</span>
                    </div>
                )}

                {/* body */}
                <div key={step} className={`flex-1 min-h-0 overflow-y-auto shp-noscroll px-5 pt-6 ${dir === "fwd" ? "shp-step-fwd" : "shp-step-back"}`}>
                    {step === 0 && (
                        <>
                            <StepTitle title="What is your age?" sub="Scores for children and adults use different limits." />
                            <AgeWheel value={p.age} onChange={(age) => setP((q) => ({ ...q, age }))} />
                        </>
                    )}

                    {step === 1 && (
                        <>
                            <StepTitle title="What is your weight?" />
                            <div className="relative mx-auto mb-6 grid grid-cols-2 w-[220px] h-10 p-1 rounded-full" style={{ background: "var(--acc-soft)" }}>
                                <span aria-hidden className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)]"
                                    style={{ background: "var(--acc)", transform: p.unit === "lbs" ? "translateX(100%)" : "none" }} />
                                {(["kg", "lbs"] as const).map((u) => (
                                    <Pressable key={u} aria-pressed={p.unit === u}
                                        onClick={() => setP((q) => q.unit === u ? q : ({ ...q, unit: u, weight: u === "lbs" ? Math.round(q.weight * 2.2046) : Math.round(q.weight / 2.2046) }))}
                                        className="relative z-10 rounded-full text-[13px] font-semibold transition-colors"
                                        style={{ color: p.unit === u ? "#fff" : "#B58A68" }}>
                                        {u}
                                    </Pressable>
                                ))}
                            </div>
                            <div className="text-center mb-5" aria-live="polite">
                                <span key={p.weight} className="shp-bump text-[76px] leading-none font-bold tabular-nums" style={{ color: "var(--acc)" }}>{p.weight}</span>
                                <span className="ml-1 text-[26px]" style={{ color: "#5C5854" }}>{p.unit}</span>
                            </div>
                            <WeightRuler unit={p.unit} value={p.weight} onChange={(weight) => setP((q) => ({ ...q, weight }))} />
                            <p className="mt-6 text-center text-[12px]" style={{ color: "var(--muted)" }}>Swipe the ruler. It ticks at every step.</p>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <StepTitle title="Lifestyle" sub="What is your typical level of physical activity?" />
                            <div key={`n${nudge}`} className={`grid grid-cols-2 gap-3 ${nudge ? "shp-shake" : ""}`}>
                                {LIFESTYLES.map(({ id, label, desc, Icon }) => {
                                    const on = p.lifestyle === id;
                                    return (
                                        <Pressable key={id} aria-pressed={on} onClick={() => setP((q) => ({ ...q, lifestyle: id }))}
                                            className={`shp-lift ${on ? "is-selected" : ""} text-left h-[150px] rounded-[20px] border p-3.5 flex flex-col`}
                                            style={{ background: on ? "var(--acc-soft)" : "#fff", borderColor: on ? "var(--acc)" : "var(--line)", color: on ? "var(--acc)" : "var(--ink)" }}>
                                            <span className="text-[15px] font-semibold">{label}</span>
                                            <span className="mt-1 text-[11.5px] leading-snug" style={{ color: "var(--muted)" }}>{desc}</span>
                                            <Icon className="shp-icon mt-auto self-end" size={26} strokeWidth={1.8} />
                                        </Pressable>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <StepTitle title="What are your primary health goals?" sub="(Select all that apply)" />
                            <div key={`n${nudge}`} className={`space-y-2.5 pb-4 ${nudge ? "shp-shake" : ""}`}>
                                {GOALS.map(({ id, label, Icon }) => {
                                    const on = p.goals.includes(id);
                                    return (
                                        <Pressable key={id} role="checkbox" aria-checked={on} onClick={() => setP((q) => ({ ...q, goals: toggle(q.goals, id) }))}
                                            className={`shp-lift ${on ? "is-selected" : ""} w-full h-[50px] px-3.5 rounded-[14px] border flex items-center gap-3 text-[14px] font-medium`}
                                            style={{ background: on ? "var(--acc-soft)" : "#fff", borderColor: on ? "var(--acc)" : "var(--line)", color: on ? "var(--acc)" : "var(--ink)" }}>
                                            <Icon className="shp-icon flex-none" size={20} strokeWidth={1.9} />
                                            <span className="flex-1 text-left">{label}</span>
                                            <Checkbox />
                                        </Pressable>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {step === 4 && (
                        <>
                            <StepTitle title="Dietary Preferences" sub="Which of the following dietary preferences do you follow?" />
                            <div key={`n${nudge}`} className={`grid grid-cols-3 gap-2.5 ${nudge ? "shp-shake" : ""}`}>
                                {DIETS.map(({ id, label, Icon }) => {
                                    const on = p.diet.includes(id);
                                    return (
                                        <Pressable key={id} aria-pressed={on}
                                            onClick={() => setP((q) => ({ ...q, diet: id === "none" ? (on ? [] : ["none"]) : toggle(q.diet.filter((d) => d !== "none"), id) }))}
                                            className={`shp-lift ${on ? "is-selected" : ""} h-[92px] rounded-[18px] border flex flex-col items-center justify-center gap-2 text-[12px] font-semibold`}
                                            style={{ background: on ? "var(--acc-soft)" : "#fff", borderColor: on ? "var(--acc)" : "var(--line)", color: on ? "var(--acc)" : "var(--ink)" }}>
                                            <span className="shp-icon grid place-items-center w-10 h-10 rounded-[12px] transition-colors duration-200"
                                                style={{ background: on ? "var(--acc)" : "#F3EEE8", color: on ? "#fff" : "#5C5854" }}>
                                                <Icon size={21} strokeWidth={1.9} />
                                            </span>
                                            {label}
                                        </Pressable>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {step === 5 && (
                        <>
                            <StepTitle title="Allergies & Food Sensitivities" sub="Do you have any known food allergies or intolerances?" />
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[13px] font-semibold">Most Common</span>
                                <span className="text-[11px]" style={{ color: "var(--muted)" }}>Swipe for more →</span>
                            </div>
                            <div className="shp-noscroll -mx-5 px-5 overflow-x-auto overscroll-contain">
                                <div className="grid grid-flow-col grid-rows-4 gap-2 w-max pr-5">
                                    {ALLERGENS.map((a) => {
                                        const on = p.allergies.includes(a);
                                        return (
                                            <Pressable key={a} aria-pressed={on}
                                                onClick={() => on ? removeAllergen(a) : setP((q) => ({ ...q, allergies: [...q.allergies, a] }))}
                                                className={`shp-lift ${on ? "is-selected" : ""} h-9 px-3.5 rounded-full border text-[13px] whitespace-nowrap`}
                                                style={{ background: on ? "var(--acc-soft)" : "#fff", borderColor: on ? "var(--acc)" : "var(--line)", color: on ? "var(--acc)" : "var(--ink)" }}>
                                                {a}
                                            </Pressable>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="mt-6 min-h-[64px]">
                                <p className="text-[12px] mb-2" style={{ color: "var(--muted)" }}>
                                    {p.allergies.length ? `Selected (${p.allergies.length})` : "Nothing selected. You can skip this."}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {p.allergies.map((a) => (
                                        <Pressable key={a} haptic={false} aria-label={`Remove ${a}`} onClick={() => removeAllergen(a)}
                                            className={`${leaving.includes(a) ? "shp-chip-out" : "shp-chip-in"} h-7 pl-2.5 pr-2 rounded-full text-[12px] font-semibold text-white flex items-center gap-1`}
                                            style={{ background: "var(--acc)" }}>
                                            {a}<X size={12} strokeWidth={2.6} />
                                        </Pressable>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {done && <ProfileReady p={p} onRestart={restart} />}
                </div>

                {/* footer */}
                {!done && (
                    <div className="px-5 pt-3 pb-6 border-t border-[#F1ECE5]" style={{ background: "var(--paper)" }}>
                        <p key={`h${nudge}`} className={`h-4 mb-2 text-center text-[11.5px] font-medium transition-opacity ${blocked && nudge ? "opacity-100 shp-shake" : "opacity-0"}`} style={{ color: "var(--acc)" }} aria-live="assertive">
                            {blocked && nudge ? hint : ""}
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            <Pressable onClick={back} disabled={step === 0} className="shp-lift h-12 rounded-full text-[14px] font-semibold disabled:opacity-40" style={{ background: "var(--acc-soft)", color: "var(--acc)" }}>
                                Back
                            </Pressable>
                            <Pressable onClick={next} aria-disabled={blocked}
                                className="shp-lift h-12 rounded-full text-[14px] font-semibold text-white transition-[filter,opacity]"
                                style={{ background: "var(--acc)", opacity: blocked ? 0.45 : 1 }}>
                                {step === 5 ? (p.allergies.length ? "Finish" : "Skip & finish") : "Next"}
                            </Pressable>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ── Final screen: the profile changes a sample product's score ── */
const ProfileReady = ({ p, onRestart }: { p: Profile; onRestart: () => void }) => {
    const base = 72;
    const flags: { text: string; pts: number }[] = [];
    if (p.allergies.includes("Milk")) flags.push({ text: "Contains milk solids (your allergy)", pts: 30 });
    if (p.goals.includes("diabetes") || p.goals.includes("weight")) flags.push({ text: "18 g added sugar per pack", pts: 12 });
    if (p.goals.includes("heart")) flags.push({ text: "High sodium for a heart-health goal", pts: 8 });
    if (p.diet.includes("vegan") || p.diet.includes("dairyfree")) flags.push({ text: "Not suitable for your diet", pts: 10 });
    const target = Math.max(8, base - flags.reduce((s, f) => s + f.pts, 0));
    const [score, setScore] = useState(base);

    useEffect(() => {
        if (target === base) return;
        let raf = 0;
        const t0 = performance.now() + 500;
        const run = (t: number) => {
            const k = Math.min(1, Math.max(0, (t - t0) / 900));
            setScore(Math.round(base - (base - target) * (1 - Math.pow(1 - k, 3))));
            if (k < 1) raf = requestAnimationFrame(run);
        };
        raf = requestAnimationFrame(run);
        return () => cancelAnimationFrame(raf);
    }, [target]);

    const tone = score >= 60 ? "#2E9E5B" : score >= 40 ? "#E3A008" : "#E5484D";
    const summary = [
        `${p.age} yrs`, `${p.weight} ${p.unit}`,
        LIFESTYLES.find((l) => l.id === p.lifestyle)?.label,
        ...p.goals.map((g) => GOALS.find((x) => x.id === g)?.label),
        ...p.diet.filter((d) => d !== "none").map((d) => DIETS.find((x) => x.id === d)?.label),
        ...p.allergies.map((a) => `No ${a.toLowerCase()}`),
    ].filter(Boolean) as string[];

    return (
        <div className="pt-6 pb-6">
            <div className="mx-auto w-[76px] h-[76px] rounded-full grid place-items-center shp-ring" style={{ background: "var(--acc)" }}>
                <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden>
                    <path className="shp-draw" d="M10 21l7 7 14-15" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </div>
            <h3 className="mt-5 text-center text-[22px] font-semibold shp-rise" style={{ animationDelay: "250ms" }}>Your snack profile is ready</h3>
            <p className="mt-1.5 text-center text-[13px] shp-rise" style={{ color: "var(--muted)", animationDelay: "320ms" }}>Every scan now checks against this.</p>

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                {summary.map((s, i) => (
                    <span key={s + i} className="shp-rise h-7 px-2.5 rounded-full text-[11.5px] font-medium grid place-items-center"
                        style={{ background: "var(--acc-soft)", color: "#B4551A", animationDelay: `${380 + i * 45}ms` }}>{s}</span>
                ))}
            </div>

            <div className="mt-6 rounded-[20px] border bg-white p-4 shp-rise" style={{ borderColor: "var(--line)", animationDelay: "520ms" }}>
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-[12px] grid place-items-center text-[22px]" style={{ background: "#FFF4D6" }} aria-hidden>🍪</div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[11px]" style={{ color: "var(--muted)" }}>Sample product</p>
                        <p className="text-[14px] font-semibold truncate">Cream biscuits</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px]" style={{ color: "var(--muted)" }}>For you</p>
                        <p className="text-[26px] leading-none font-bold tabular-nums transition-colors duration-300" style={{ color: tone }}>{score}</p>
                    </div>
                </div>
                <div className="mt-3 pt-3 border-t space-y-1.5" style={{ borderColor: "#F3EEE8" }}>
                    {flags.length ? flags.map((f, i) => (
                        <p key={f.text} className="shp-rise flex items-center justify-between text-[12px]" style={{ animationDelay: `${900 + i * 120}ms` }}>
                            <span>{f.text}</span><span className="font-semibold" style={{ color: "#E5484D" }}>−{f.pts}</span>
                        </p>
                    )) : (
                        <p className="text-[12px]" style={{ color: "var(--muted)" }}>No conflicts with your profile. Try picking Milk, Heart Health or Vegan.</p>
                    )}
                </div>
            </div>

            <Pressable onClick={onRestart} className="shp-lift mt-5 mx-auto h-11 px-5 rounded-full flex items-center gap-2 text-[13px] font-semibold" style={{ background: "var(--acc-soft)", color: "var(--acc)" }}>
                <RotateCcw size={15} /> Start over
            </Pressable>
        </div>
    );
};

/* ── Hover → touch mapping shown next to the phone ── */
const MAPPING: { Icon: LucideIcon; hover: string; touch: string }[] = [
    { Icon: Hand, hover: "Hover lift shows a card is clickable", touch: "The card scales to 95% the moment a finger lands and springs back on release. A ripple spreads from the exact touch point." },
    { Icon: Pointer, hover: "Hover highlight previews the choice", touch: "Selection carries the feedback instead: the tint fades in, the icon pops and the checkbox draws its tick. It stays on screen, so nothing is lost when the finger lifts." },
    { Icon: Fingerprint, hover: "Cursor shows what can scroll or drag", touch: "Faded wheel numbers, cut-off chip rows and the ruler edge fade show there is more to swipe." },
    { Icon: Vibrate, hover: "Hover tooltip explains a disabled button", touch: "Tapping Next too early shakes the options and names what is missing. Where the phone supports it, the wheel and ruler tick with a light vibration." },
];

export const SnackHackPersonalization = ({ accentColor = "#FF6B01" }: { accentColor?: string }) => (
    <section className="max-w-6xl mx-auto py-12 md:py-16 px-1" aria-labelledby="snackhack-personal-title">
        <style>{CSS}</style>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-12 lg:gap-16 items-start">
            <div>
                <p className="text-[13px] tracking-[0.2em] uppercase text-white/35 mb-3">Beyond the MVP</p>
                <h2 id="snackhack-personal-title" className="text-[26px] md:text-[36px] font-semibold text-white tracking-[-0.03em] mb-4">
                    Personalisation: Profile Assessment
                </h2>
                <p className="text-[15px] md:text-[17px] text-white/50 leading-7 mb-4">
                    The MVP gave every shopper the same score for the same snack. A biscuit that is fine for one person can be a problem for someone with a milk allergy or a diabetes goal. The next phase adds six short questions after sign-up: age, weight, activity, goals, diet and allergies.
                </p>
                <p className="text-[15px] md:text-[17px] text-white/50 leading-7 mb-10">
                    Each question takes one tap or one swipe, and only the allergy step can be skipped. When the profile is done, the score is recalculated for that person, and the reasons appear under the number.
                </p>

                <h3 className="text-[19px] md:text-[22px] font-medium text-white tracking-[-0.02em] mb-2">Feedback without hover</h3>
                <p className="text-[15px] text-white/45 leading-7 mb-6">
                    A phone never sends a hover event, so every cue a desktop gives on hover had to come from the touch itself. The prototype uses hover lift only on devices with a mouse or trackpad.
                </p>
                <ul className="space-y-4">
                    {MAPPING.map(({ Icon, hover, touch }) => (
                        <li key={hover} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                            <span className="flex-none grid place-items-center w-10 h-10 rounded-xl" style={{ background: `${accentColor}1f`, color: accentColor }}>
                                <Icon size={19} />
                            </span>
                            <div>
                                <p className="text-[13px] text-white/35 line-through decoration-white/20 mb-1">{hover}</p>
                                <p className="text-[14.5px] text-white/70 leading-6">{touch}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="lg:sticky lg:top-24">
                <SnackPhone accentColor={accentColor} />
                <p className="mt-4 text-center text-[13px] text-white/40">Interactive. Tap, swipe and drag through all six questions.</p>
            </div>
        </div>
    </section>
);
