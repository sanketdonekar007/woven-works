import { Figma, Plug, TerminalSquare } from "lucide-react";

/* Tools, each tied to what it did in the work rather than a skill bar. */
const tools = [
  {
    name: "Figma",
    Icon: Figma,
    why: "Components, variables and Dev Mode specs for every product on this page, including the CheckAlt and TalentAxis design systems.",
  },
  {
    name: "Claude Code",
    Icon: TerminalSquare,
    why: "Turns designs into working prototypes that engineers and stakeholders can click through. Many of the Playground experiments start here.",
  },
  {
    name: "Figma MCP",
    Icon: Plug,
    why: "Connects the design file to Claude Code, so prototypes start from the real components instead of screenshots.",
  },
];

export const ToolsBand = () => (
  <div className="mx-auto max-w-[1200px]">
    <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <span className="keep-color mb-4 inline-block text-[12px] font-semibold uppercase tracking-[0.22em] text-primary">Tools</span>
        <h2 className="text-[32px] md:text-[44px] font-medium leading-[1.1] tracking-[-0.03em] text-white">
          What I reach for,
          <br className="hidden md:block" /> and why.
        </h2>
      </div>
      <p className="max-w-[380px] text-[15px] leading-[1.6] font-light text-white/45">
        Design and code now sit in one loop. These three keep it tight.
      </p>
    </div>
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {tools.map(({ name, Icon, why }) => (
        <li key={name} className="tool-card rounded-[22px] border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-white/25">
          <span className="keep-color mb-6 flex h-11 w-11 items-center justify-center rounded-[12px] bg-primary/15 text-primary">
            <Icon size={20} />
          </span>
          <h3 className="text-[19px] font-medium text-white">{name}</h3>
          <p className="mt-2 text-[14px] leading-[1.6] font-light text-white/55">{why}</p>
        </li>
      ))}
    </ul>
  </div>
);
