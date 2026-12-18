import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, MapPin } from "lucide-react";
import { useReducedMotion } from "./shared";
import { v1Path } from "@/lib/routes";

/* About in one bento: portrait, approach, the habits behind the work (each
   linked to the case study that shows it), education, and the process. */

const habits = [
  { text: "I map the system before the screens", to: "/projects/vstatecompliance", proof: "vState" },
  { text: "I test whether the design moved the number", to: "/projects/snackhack", proof: "SnackHack" },
  { text: "I prototype with AI, early and often", to: "#ai-experiments", proof: "Playground" },
  { text: "I build one component set, then reuse it", to: "/projects/talentaxis", proof: "TalentAxis" },
];

const steps = ["Dig in", "Map", "Focus", "Design", "Test", "Ship"];

const Cell = ({ className = "", children }: { className?: string; children: React.ReactNode }) => (
  <div className={`bento-cell rounded-[22px] border border-white/10 bg-[#0d0d0d] p-6 ${className}`}>{children}</div>
);

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">{children}</span>
);

const ProcessCell = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [lit, setLit] = useState(reduced ? steps.length : 0);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let n = 0;
        timer = window.setInterval(() => {
          n += 1;
          setLit(n);
          if (n >= steps.length) window.clearInterval(timer);
        }, 260);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [reduced]);

  return (
    <Cell className="md:col-span-2">
      <Label>My process · and back again</Label>
      <div ref={ref} className="relative">
        <span aria-hidden className="absolute left-[8%] right-[8%] top-[11px] h-px bg-white/10" />
        <span
          aria-hidden
          className="keep-color absolute left-[8%] top-[11px] h-px bg-primary transition-[width] duration-300"
          style={{ width: `${(Math.max(0, lit - 1) / (steps.length - 1)) * 84}%` }}
        />
        <ol className="relative grid grid-cols-6">
          {steps.map((s, i) => (
            <li key={s} className="flex flex-col items-center gap-3 text-center">
              <span
                className={`bento-dot keep-color flex h-[22px] w-[22px] items-center justify-center rounded-full text-[10px] font-semibold transition-colors duration-300${
                  i < lit ? " is-lit" : ""
                }`}
              >
                {i < lit ? "✓" : i + 1}
              </span>
              <span className={`text-[12px] md:text-[13px] font-medium ${i < lit ? "text-white" : "text-white/40"}`}>{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </Cell>
  );
};

export const AboutBento = () => (
  <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-4 md:grid-cols-4">
    {/* Portrait */}
    <div className="bento-cell group relative overflow-hidden rounded-[22px] border border-white/10 md:row-span-2 min-h-[360px]">
      <img
        src="/lovable-uploads/sanket-portrait.jpg"
        alt="Sanket Donekar"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover grayscale transition-[filter] duration-700 group-hover:grayscale-0"
      />
      <div className="keep-color absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5 pt-16">
        <p className="text-[18px] font-medium text-white">Sanket Donekar</p>
        <p className="text-[13px] font-light text-white/70">Senior UX Designer</p>
      </div>
    </div>

    {/* Approach */}
    <Cell className="md:col-span-2">
      <Label>My approach</Label>
      <p className="text-[20px] md:text-[24px] leading-[1.4] font-light text-white/80">
        Engineering shows me how systems work. Analytics shows me whether they work.{" "}
        <span className="keep-color font-medium text-primary">Design is where I make them work for people.</span>
      </p>
    </Cell>

    {/* Years */}
    <Cell className="flex flex-col justify-between">
      <Label>Experience</Label>
      <div>
        <p className="keep-color text-[56px] font-medium leading-none tracking-[-0.04em] text-primary">5+</p>
        <p className="mt-2 text-[14px] leading-[1.5] font-light text-white/55">years designing B2B SaaS and enterprise products</p>
      </div>
    </Cell>

    {/* Habits, each linked to its proof */}
    <Cell className="md:col-span-2">
      <Label>How I work</Label>
      <ul className="flex flex-col">
        {habits.map((h) => {
          const inner = (
            <>
              <span className="text-[15px] font-light text-white/80">{h.text}</span>
              <span className="flex flex-none items-center gap-1.5 text-[12px] font-light text-white/40 transition-colors group-hover:text-white/80">
                {h.proof}
                <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </>
          );
          const cls = "group flex items-center justify-between gap-4 border-b border-white/10 py-3 last:border-0";
          return (
            <li key={h.text}>
              {h.to.startsWith("#") ? (
                <a href={h.to} className={cls}>{inner}</a>
              ) : (
                <Link to={h.to} className={cls}>{inner}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </Cell>

    {/* Education */}
    <Cell className="bento-edu flex flex-col gap-4">
      <Label>Education</Label>
      <div className="flex gap-3">
        <GraduationCap size={18} className="mt-0.5 flex-none text-primary" />
        <div>
          <p className="text-[15px] font-medium text-white">MBA, Business Analytics</p>
          <p className="text-[13px] font-light text-white/45">Pune University · 2022–24</p>
        </div>
      </div>
      <div className="flex gap-3">
        <GraduationCap size={18} className="mt-0.5 flex-none text-primary" />
        <div>
          <p className="text-[15px] font-medium text-white">B.E., Information Technology</p>
          <p className="text-[13px] font-light text-white/45">MIT Pune · 2016–19</p>
        </div>
      </div>
    </Cell>

    {/* Process */}
    <ProcessCell />

    {/* Where */}
    <Cell className="flex flex-col justify-between">
      <Label>Based in</Label>
      <div>
        <p className="flex items-center gap-2 text-[20px] font-medium text-white">
          <MapPin size={18} className="text-primary" /> Pune, India
        </p>
        <p className="mt-2 text-[14px] leading-[1.5] font-light text-white/55">Working with clients in the US, the UAE and India</p>
      </div>
    </Cell>

    <Link
      to={v1Path("/about")}
      className="bento-cell group flex items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-[#0d0d0d] p-6 transition-colors hover:border-white/25"
    >
      <span className="text-[16px] font-medium text-white">More about me</span>
      <ArrowRight size={18} className="text-white/50 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white" />
    </Link>
  </div>
);
