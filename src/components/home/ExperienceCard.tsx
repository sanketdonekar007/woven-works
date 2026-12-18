import { Lock } from "lucide-react";

/* Current role in one wide card, earlier roles as slim rows underneath.
   Facts come from the resume and the About page. */

const current = {
  role: "Senior UX Designer",
  company: "RedBeryl Tech Solutions",
  place: "Pune",
  dates: "Mar 2024 – Present",
  summary:
    "I own end-to-end UX for B2B SaaS and enterprise products in compliance, supply chain, hiring, fintech operations and health: from requirements and IA to prototypes and developer-ready specs.",
  bullets: [
    "Led design for TalentAxis, an AI hiring platform: 3 apps across web, iOS and Android, 51 flows on one component set.",
    "Turned an AI-generated prototype into Nexus and ObservabilityOS for a US check-processing client, with a design system across 17 use cases.",
    "vState compliance SaaS: 45% faster filing cycles and 70% fewer client status inquiries in the pilot.",
    "AccuRest supply chain: shipment creation went from 45 to 8 minutes in usability testing.",
    "Use Figma MCP and Claude Code to turn designs into working prototypes for engineers and stakeholders.",
  ],
};

const earlier = [
  { role: "UI/UX Designer", company: "Esoftcode", dates: "Mar 2023 – Feb 2024", note: "Component library across 8 CRM modules" },
  { role: "UI Designer", company: "KnackBe Tech", dates: "Jul 2021 – Mar 2023", note: "FMCG shopping app, brand and campaigns" },
];

const METRIC = /(\d+% |\d+ to \d+ minutes|\d+ apps|\d+ flows|\d+ use cases)/;
const mark = (t: string) =>
  t.split(METRIC).map((part, i) =>
    i % 2 ? (
      <span key={i} className="keep-color font-medium text-primary">
        {part}
      </span>
    ) : (
      part
    )
  );

export const ExperienceCard = () => (
  <div className="mx-auto max-w-[1100px]">
    <article className="grid grid-cols-1 gap-8 rounded-[26px] border border-white/10 bg-[#0d0d0d] p-6 md:p-9 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12">
      <div className="flex flex-col items-start gap-3">
        <span className="keep-color inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[12px] font-medium text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
          Current role
        </span>
        <h3 className="mt-2 text-[24px] md:text-[28px] font-medium leading-tight tracking-[-0.02em] text-white">{current.role}</h3>
        <p className="text-[15px] font-light text-white/55">
          {current.company} · {current.place}
        </p>
        <p className="text-[14px] font-light text-white/40">{current.dates}</p>
      </div>

      <div>
        <p className="text-[17px] leading-[1.6] font-light text-white/75">{current.summary}</p>
        <ul className="mt-6 flex flex-col gap-3">
          {current.bullets.map((b) => (
            <li key={b} className="flex gap-3 text-[15px] leading-[1.55] font-light text-white/55">
              <span aria-hidden className="mt-[9px] h-1 w-1 flex-none rounded-full bg-white/40" />
              <span>{mark(b)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-7 flex items-start gap-2 border-t border-white/10 pt-5 text-[13px] leading-[1.55] font-light text-white/40">
          <Lock size={14} className="mt-0.5 flex-none" />
          Some client work is under NDA, so those case studies are password-protected. I'm glad to walk through them in an interview.
        </p>
      </div>
    </article>

    <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
      {earlier.map((e) => (
        <li key={e.company} className="flex flex-col gap-1 rounded-[20px] border border-white/10 bg-[#0d0d0d] px-6 py-5">
          <div className="flex items-baseline justify-between gap-3">
            <h4 className="text-[17px] font-medium text-white">{e.role}</h4>
            <span className="text-[13px] font-light text-white/40">{e.dates}</span>
          </div>
          <p className="text-[14px] font-light text-white/55">{e.company}</p>
          <p className="text-[13px] font-light text-white/40">{e.note}</p>
        </li>
      ))}
    </ul>
  </div>
);
