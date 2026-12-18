import { TextReveal } from "@/components/TextReveal";
import { Rise } from "./shared";

/* Eyebrow → headline → one-line intro. Every home section opens the same way,
   so the page reads as one story instead of a stack of unrelated blocks. */
export const SectionHead = ({
  eyebrow,
  title,
  intro,
  align = "center",
  className = "",
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  align?: "center" | "left";
  className?: string;
}) => (
  <div className={`${align === "center" ? "mx-auto text-center" : "text-left"} max-w-[760px] ${className}`}>
    <Rise className="mb-4">
      <span className="keep-color inline-block text-[12px] font-semibold uppercase tracking-[0.22em] text-primary">
        {eyebrow}
      </span>
    </Rise>
    <TextReveal
      as="h2"
      text={title}
      className="text-[36px] md:text-[52px] lg:text-[60px] font-medium leading-[1.05] tracking-[-0.03em] text-white"
    />
    {intro && (
      <Rise as="p" delay={260} className={`mt-5 text-[17px] leading-[1.6] font-light text-white/50 ${align === "center" ? "mx-auto max-w-[600px]" : "max-w-[560px]"}`}>
        {intro}
      </Rise>
    )}
  </div>
);
