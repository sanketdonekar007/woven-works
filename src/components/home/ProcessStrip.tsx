import { useEffect, useRef, useState } from "react";
import { Crosshair, FlaskConical, Map as MapIcon, PenTool, Rocket, Search } from "lucide-react";
import { useReducedMotion } from "./shared";
import { TextReveal } from "@/components/TextReveal";

const steps = [
  { n: "01", verb: "Dig in", note: "Users, data,\ndomain rules", Icon: Search },
  { n: "02", verb: "Map", note: "Journeys,\nservice blueprints", Icon: MapIcon },
  { n: "03", verb: "Focus", note: "The problem\nworth solving", Icon: Crosshair },
  { n: "04", verb: "Design", note: "Flows, UI,\ndesign systems", Icon: PenTool },
  { n: "05", verb: "Test", note: "Usability tests,\nreal users", Icon: FlaskConical },
  { n: "06", verb: "Ship", note: "Handoff, then\nmeasure impact", Icon: Rocket },
];

/* "How I think": six process steps in one card, with a note that the cycle repeats.
   Steps stagger in and a light sweeps across the first time the strip scrolls into view. */
export const ProcessStrip = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [run, setRun] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      setRun(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRun(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -60px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <div ref={ref} className="process-strip mx-auto max-w-[1200px]" data-run={run || undefined}>
      <div className="mb-12 text-center md:mb-16">
        <TextReveal
          as="h2"
          text="My process."
          className="text-[40px] md:text-[64px] lg:text-[80px] font-medium leading-none tracking-[-0.03em] text-white"
        />
        <p className="mt-5 mx-auto max-w-[680px] lg:max-w-none lg:whitespace-nowrap text-[17px] leading-[1.6] font-light text-white/50">
          Six steps I repeat on every product, from the first interview to measuring what shipped.
        </p>
      </div>

      <div className="process-panel relative overflow-hidden rounded-[22px]">
        <span aria-hidden className="process-sweep pointer-events-none absolute inset-y-0 z-10 w-1/3" />

        {/* Mobile: a vertical list joined by a line through the icons. Desktop: six columns. */}
        <ol className="relative flex flex-col md:grid md:grid-cols-6">
          <span aria-hidden className="process-line-v pointer-events-none absolute left-[36px] top-8 bottom-8 w-px md:hidden" />
          <span aria-hidden className="process-line pointer-events-none absolute hidden h-px md:block" />
          {steps.map(({ n, verb, note, Icon }, i) => (
            <li
              key={verb}
              className="process-step group relative flex items-center gap-4 overflow-hidden px-5 py-4 md:block md:px-5 md:py-7"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span aria-hidden className="process-step__hover pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span
                aria-hidden
                className="process-step__num keep-color pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-black leading-none md:right-2 md:top-auto md:bottom-0 md:translate-y-0"
                style={{ "--num-alpha": 0.06 + i * 0.012 } as React.CSSProperties}
              >
                {n}
              </span>
              <span className="process-step__icon relative flex h-8 w-8 flex-none items-center justify-center rounded-[10px]">
                <Icon size={16} strokeWidth={1.8} className="text-primary" />
              </span>
              <div className="relative min-w-0">
                <h3 className="text-[15px] md:mt-5 md:text-[17px] font-medium uppercase leading-none tracking-[0.05em] text-white">{verb}</h3>
                <p className="mt-1.5 text-[13px] leading-[1.45] text-white/45 md:mt-2 md:min-h-[35px] md:whitespace-pre-line">{note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* The loop: after shipping, the cycle starts again */}
      <p className="process-fade-late mt-4 flex items-center justify-end gap-2 text-[12px] font-medium uppercase tracking-[0.2em] text-white/40">
        <span aria-hidden className="text-[15px] leading-none text-primary">↺</span>
        and back again
      </p>
    </div>
  );
};
