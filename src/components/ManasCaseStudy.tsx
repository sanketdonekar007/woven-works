import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";
import { v1Path } from "@/lib/routes";

/* Manas Clinic · psychiatry practice system (web, three desks).
   Same chapter pattern as TalentAxis: the problem → the decisions → what we built.
   Screens are exported from the Figma file "Clinic-Management". Sample patients and numbers in the
   screens are invented; the page quotes no results because the product is still being built. */

const ACCENT = "#3DBE93";
const img = (name: string) => `/manas/${name}.webp`;

/* ── Small building blocks ──────────────────────────────────────────── */

// A full desktop screen.
const Shot = ({ src, alt, w, h, label, note }: { src: string; alt: string; w: number; h: number; label?: string; note?: string }) => (
    <figure className="min-w-0">
        <div className="overflow-hidden rounded-[16px] border border-white/10 bg-[#F2F2F1] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
            <img src={src} alt={alt} width={w} height={h} loading="lazy" className="block h-auto w-full" />
        </div>
        {label && (
            <figcaption className="mt-3 flex flex-col gap-1">
                <span className="text-[14px] font-medium text-white/85">{label}</span>
                {note && <span className="text-[13px] leading-5 text-white/45">{note}</span>}
            </figcaption>
        )}
    </figure>
);

// One card from a screen, set on the product's own panel colour so the crop reads as part of the page.
const Detail = ({ src, alt, w, h, label, note, maxW, bg }: { src: string; alt: string; w: number; h: number; label?: string; note?: string; maxW?: number; bg?: string }) => (
    <figure className="min-w-0">
        <div className="mc-stage grid place-items-center rounded-[20px] p-4 sm:p-6 md:p-8" style={bg ? { background: bg } : undefined}>
            <img src={src} alt={alt} width={w} height={h} loading="lazy" className="block h-auto w-full" style={maxW ? { maxWidth: maxW } : undefined} />
        </div>
        {label && (
            <figcaption className="mt-3 flex flex-col gap-1">
                <span className="text-[14px] font-medium text-white/85">{label}</span>
                {note && <span className="text-[13px] leading-5 text-white/45">{note}</span>}
            </figcaption>
        )}
    </figure>
);

const ChapterHead = ({ n, title, thesis, id }: { n: string; title: string; thesis: string; id: string }) => (
    <RevealOnScroll>
        <header id={id} className="scroll-mt-28 border-t border-white/10 pt-10 md:pt-14">
            <p className="text-[13px] font-medium tabular-nums tracking-[0.2em] text-white/35">{n}</p>
            <h2 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-[52px]">{title}</h2>
            <p className="mt-4 max-w-3xl text-[19px] leading-[1.5] text-white/60 md:text-[22px]">{thesis}</p>
        </header>
    </RevealOnScroll>
);

const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
    <section className="mt-14 md:mt-20">
        <RevealOnScroll>
            <h3 className="flex items-baseline gap-3 text-[13px] font-medium uppercase tracking-[0.18em] text-white/40">
                <span className="grid h-6 w-6 place-items-center rounded-full text-[12px] font-semibold tracking-normal text-black" style={{ background: ACCENT }}>
                    {n}
                </span>
                {title}
            </h3>
        </RevealOnScroll>
        <div className="mt-6">{children}</div>
    </section>
);

const Lead = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <RevealOnScroll>
        <h4 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-white md:text-[30px]">{title}</h4>
        <div className="mt-4 max-w-3xl space-y-4 text-[16px] leading-[1.75] text-white/60 md:text-[17px]">{children}</div>
    </RevealOnScroll>
);

const Notes = ({ title, items }: { title: string; items: string[] }) => (
    <div>
        <p className="mb-4 text-[12px] uppercase tracking-[0.18em] text-white/35">{title}</p>
        <ol className="space-y-4">
            {items.map((item, i) => (
                <li key={item} className="flex gap-4 text-[15px] leading-6 text-white/70">
                    <span className="mt-0.5 grid h-6 w-6 flex-shrink-0 place-items-center rounded-full border border-white/15 text-[12px] text-white/50">
                        {i + 1}
                    </span>
                    <span>{item}</span>
                </li>
            ))}
        </ol>
    </div>
);

const Decisions = ({ items }: { items: { title: string; body: string }[] }) => (
    <div className="grid gap-3 sm:grid-cols-2">
        {items.map((c, i) => (
            <RevealOnScroll key={c.title}>
                <article className="h-full rounded-[18px] border border-white/10 bg-white/[0.025] p-5 md:p-6">
                    <span className="mc-accent-text inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em]" style={{ background: `${ACCENT}26` }}>
                        Decision {i + 1}
                    </span>
                    <h5 className="mt-3 text-[17px] font-medium leading-snug text-white">{c.title}</h5>
                    <p className="mt-2 text-[14px] leading-6 text-white/50">{c.body}</p>
                </article>
            </RevealOnScroll>
        ))}
    </div>
);

const MoreDetail = ({ summary, children }: { summary: string; children: React.ReactNode }) => (
    <details className="ta-more group mt-14 rounded-[20px] border border-white/10 bg-white/[0.02]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 md:px-7">
            <span>
                <span className="block text-[12px] uppercase tracking-[0.18em] text-white/35">More detail</span>
                <span className="mt-1 block text-[16px] text-white/80">{summary}</span>
            </span>
            <ChevronDown className="h-5 w-5 flex-shrink-0 text-white/50 transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-white/10 px-5 py-8 md:px-7 md:py-10">{children}</div>
    </details>
);

/* ── Page ───────────────────────────────────────────────────────────── */

/* The doctor's whole day with one patient, Aditi, and where each step happens. */
const journey: { time: string; step: string; screens: string; where: ("Desk" | "Phone")[]; ch: string }[] = [
    { time: "07:30", step: "Start the day", screens: "My day: who's booked, what's open from yesterday", where: ["Desk", "Phone"], ch: "mc-doctor" },
    { time: "10:52", step: "An alert arrives", screens: "Question 9 answered “nearly every day”, mid-session", where: ["Phone", "Desk"], ch: "mc-phone" },
    { time: "11:20", step: "Before she walks in", screens: "Record, check-in scores, last visit", where: ["Desk"], ch: "mc-doctor" },
    { time: "11:24", step: "The session", screens: "Consent, then the Marathi scribe listens", where: ["Desk"], ch: "mc-scribe" },
    { time: "11:50", step: "Note and prescription", screens: "Check the draft, set risk, sign the Rx", where: ["Desk", "Phone"], ch: "mc-scribe" },
    { time: "11:58", step: "Close the visit", screens: "Follow-up, safety call, what each desk is told", where: ["Desk"], ch: "mc-after" },
    { time: "Thu 18:04", step: "Between visits", screens: "Safety call logged from the phone; outcomes on the desk", where: ["Phone", "Desk"], ch: "mc-after" },
    { time: "19:40", step: "End of the day", screens: "Unsigned notes, open alerts, tomorrow's list", where: ["Desk", "Phone"], ch: "mc-after" },
];

const Journey = () => (
    <RevealOnScroll>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {journey.map((j, i) => (
                <li key={j.step}>
                    <a
                        href={`#${j.ch}`}
                        onClick={(e) => {
                            e.preventDefault();
                            document.getElementById(j.ch)?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                        className="flex h-full flex-col rounded-[18px] border border-white/10 p-5 transition-colors hover:border-white/25"
                    >
                        <span className="flex items-center justify-between text-[12px] tabular-nums text-white/35">
                            <span>{String(i + 1).padStart(2, "0")}</span>
                            <span className="font-mono">{j.time}</span>
                        </span>
                        <span className="mt-3 text-[17px] font-medium text-white">{j.step}</span>
                        <span className="mt-1 flex-1 text-[14px] leading-6 text-white/50">{j.screens}</span>
                        <span className="mt-4 flex gap-1.5">
                            {j.where.map((w) => (
                                <span
                                    key={w}
                                    className="rounded-full border px-2.5 py-0.5 text-[11px] uppercase tracking-[0.14em]"
                                    style={w === "Phone" ? { borderColor: `${ACCENT}66`, color: ACCENT } : { borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.5)" }}
                                >
                                    {w}
                                </span>
                            ))}
                        </span>
                    </a>
                </li>
            ))}
        </ol>
    </RevealOnScroll>
);

const phones = [
    { src: "m-today", alt: "Phone: today's list with the question 9 alert on top", label: "10:53 · Today", note: "The alert, who's in session, who's next." },
    { src: "m-checkin", alt: "Phone: Aditi's check-in scores and what reception sees", label: "10:54 · The check-in", note: "Her answer, and what reception will and won't see." },
    { src: "m-sign", alt: "Phone: signing a drafted prescription with a PIN", label: "11:02 · Sign an Rx", note: "Signs what was drafted. Doses are edited on the desk." },
    { src: "m-call", alt: "Phone: logging the safety call in three taps", label: "Thu 18:09 · Safety call", note: "Three taps and a line, dictated in Marathi if easier." },
    { src: "m-endofday", alt: "Phone: what's still open at the end of the day", label: "19:40 · End of day", note: "What's open, and proof no audio is left anywhere." },
];

const Phones = () => (
    <RevealOnScroll>
        <div className="mc-hero-stage overflow-hidden rounded-[24px] border border-white/10 px-4 py-8 sm:px-6 md:px-10 md:py-12">
            <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0">
                {phones.map((p) => (
                    <figure key={p.src} className="w-[62vw] max-w-[260px] shrink-0 snap-center sm:w-[calc((100%-48px)/3)] sm:max-w-[290px]">
                        <img
                            src={img(p.src)}
                            alt={p.alt}
                            width={780}
                            height={1688}
                            loading="lazy"
                            className="block h-auto w-full rounded-[22px] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)] ring-1 ring-white/10"
                        />
                        <figcaption className="mt-4">
                            <span className="block text-[14px] font-medium text-white">{p.label}</span>
                            <span className="mt-1 block text-[13px] leading-5 text-white/50">{p.note}</span>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </div>
    </RevealOnScroll>
);

const chapters = [
    { id: "mc-desk", n: "01", name: "Front desk", line: "Reception needs the day, not the diagnosis." },
    { id: "mc-doctor", n: "02", name: "The doctor's room", line: "Twenty minutes, one record, and a risk nobody can miss." },
    { id: "mc-scribe", n: "03", name: "Marathi scribe", line: "The session is in Marathi. The note shouldn't cost the patient the doctor's eyes." },
    { id: "mc-after", n: "04", name: "After the visit", line: "A visit ends when every desk knows its part and the next date is set." },
    { id: "mc-phone", n: "05", name: "The doctor's phone", line: "Four jobs that can't wait for the desk, and nothing else." },
    { id: "mc-store", n: "06", name: "Medical store", line: "Nothing leaves the counter without a signed prescription." },
];

const facts = [
    ["My role", "Product design"],
    ["Client", "A psychiatry clinic in Hingoli, Maharashtra"],
    ["Timeline", "1 month · 2026"],
    ["Platform", "Web for each desk, plus the doctor's phone"],
];

const scale = [
    ["3", "desks"],
    ["1", "patient record"],
    ["1", "component set"],
];

export const ManasCaseStudy = () => (
    <article className="pb-10">
        {/* ── Hero ── */}
        <header id="mc-top" className="scroll-mt-28 pt-16">
            <RevealOnScroll>
                <p className="mb-5 text-[13px] font-light uppercase tracking-[0.22em] text-white/40">
                    Manas Clinic · Psychiatry practice system · In development
                </p>
                <h1 className="dt-display w-full text-white">
                    One patient record, <span className="dt-accent">three desks that each see only their part.</span>
                </h1>
                <p className="mt-7 max-w-3xl text-[18px] font-light leading-[1.6] text-white/60 md:text-[21px]">
                    A one-doctor psychiatry clinic runs on three desks: reception, the doctor's room and the clinic's own medical
                    store. Each one needs a different slice of the same patient. In mental health, who sees which slice matters as
                    much as how fast they see it.
                </p>
            </RevealOnScroll>

            <RevealOnScroll delay={80}>
                <dl className="mt-10 grid grid-cols-2 border-y border-white/10 lg:grid-cols-4">
                    {facts.map(([k, v]) => (
                        <div key={k} className="border-b border-r border-white/10 px-5 py-5 last:border-r-0 md:px-6 lg:border-b-0">
                            <dt className="mb-1.5 text-[12px] uppercase tracking-[0.2em] text-white/30">{k}</dt>
                            <dd className="text-[15px] font-medium leading-snug text-white">{v}</dd>
                        </div>
                    ))}
                </dl>
            </RevealOnScroll>

            <RevealOnScroll delay={120}>
                <div className="mc-hero-stage mt-12 overflow-hidden rounded-[28px] border border-white/10 px-5 pt-8 md:px-12 md:pt-14">
                    <div className="mx-auto max-w-[1040px] overflow-hidden rounded-t-[16px] border border-b-0 border-white/15">
                        <img src={img("myday")} alt="The doctor's day: a risk alert above the schedule" width={2880} height={2272} className="block h-auto w-full" />
                    </div>
                </div>
            </RevealOnScroll>

            <RevealOnScroll delay={140}>
                <div className="mt-10 grid gap-8 rounded-[24px] border border-white/10 bg-white/[0.025] p-6 md:grid-cols-[auto_1fr] md:items-center md:gap-12 md:p-10">
                    <div className="flex items-end gap-6 md:gap-8">
                        {scale.map(([v, l], i) => (
                            <div key={l}>
                                <span className="block text-[44px] font-semibold leading-none tracking-[-0.04em] md:text-[60px]" style={{ color: i === 1 ? ACCENT : "#fff" }}>
                                    {v}
                                </span>
                                <span className="mt-2 block text-[12px] uppercase tracking-[0.18em] text-white/40">{l}</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-[16px] leading-7 text-white/60 md:text-[17px]">
                        The clinic worked from an appointment register, a prescription pad and a stock notebook. Each one held part of
                        the patient, and the parts didn't meet.{" "}
                        <span className="text-white">
                            The ask: put the whole practice on one system without putting a psychiatric diagnosis in front of
                            everyone who handles the patient.
                        </span>
                    </p>
                </div>
            </RevealOnScroll>

            <nav aria-label="Chapters" className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {chapters.map((c) => (
                    <a
                        key={c.id}
                        href={`#${c.id}`}
                        onClick={(e) => {
                            e.preventDefault();
                            document.getElementById(c.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                        className="group flex flex-col rounded-[20px] border border-white/10 p-5 transition-colors hover:border-white/25 md:p-6"
                    >
                        <span className="text-[13px] tabular-nums text-white/35">{c.n}</span>
                        <span className="mt-3 text-[20px] font-medium text-white">{c.name}</span>
                        <span className="mt-1 flex-1 text-[14px] leading-6 text-white/50">{c.line}</span>
                        <span className="mt-4 text-white/40 transition-transform group-hover:translate-y-0.5">↓</span>
                    </a>
                ))}
            </nav>
        </header>

        {/* ── 01 Front desk ── */}
        <div className="mt-24 md:mt-32">
            <ChapterHead
                id="mc-desk"
                n="01"
                title="Front desk"
                thesis="Reception runs the day: who's here, who's next, who has paid. None of that needs a diagnosis."
            />

            <Step n={1} title="The problem">
                <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-14">
                    <Lead title="In a small town, the waiting room knows everyone">
                        <p>
                            In a town the size of Hingoli, the person at the desk may well know the patient's family. Many people
                            put off seeing a psychiatrist for exactly that reason. A paper file left open at reception, or a
                            prescription read out across the counter, is enough to keep someone away.
                        </p>
                        <p>
                            At the same time the desk is busy. Follow-ups are short, first consultations are long, walk-ins arrive,
                            and someone always asks how long they'll have to wait.
                        </p>
                    </Lead>
                    <Notes
                        title="What the front desk needs"
                        items={[
                            "Today's list in order, with who is waiting and for how long.",
                            "The next free slot, because that's what every phone call asks.",
                            "Fees in the same row, so nobody leaves without paying or pays twice.",
                            "Nothing about the illness itself. It isn't the desk's to know.",
                        ]}
                    />
                </div>
            </Step>

            <Step n={2} title="The decisions">
                <Lead title="Give the desk the day, and only the day">
                    <p>
                        I built reception's screen around the queue and left the clinical record out of it entirely. The decision
                        about privacy is made by the system, not left to the habits of whoever is on shift.
                    </p>
                </Lead>
                <div className="mt-8">
                    <Decisions
                        items={[
                            { title: "Reception never sees the diagnosis", body: "The desk works with name, phone, visit length and fee. Diagnoses, session notes and prescriptions aren't on its screens at all." },
                            { title: "Waiting time, counted for them", body: "“Waiting · 14 min” sits in the row and turns amber. Reception can tell a patient where they are without walking to the doctor's door." },
                            { title: "Tokens and open slots in one list", body: "An open 12:40 slot sits in the queue between real patients, so the next free time is visible when the phone rings." },
                            { title: "Payment in the same row", body: "“₹600 · due”, “after visit”, “paid”. Unpaid visits get their own filter at the end of the day." },
                        ]}
                    />
                </div>
            </Step>

            <Step n={3} title="What we built">
                <Lead title="The front desk, on one screen">
                    <p>
                        Four numbers at the top: booked, checked in, the next free slot and what's been collected. Under them,
                        the day's queue with token, time, visit type, status in words and payment. At the bottom, a plain note
                        says what the desk can and can't see, so new staff learn the rule from the screen itself.
                    </p>
                </Lead>
                <div className="mt-10">
                    <Shot src={img("reception")} alt="Reception front desk with today's queue" w={2880} h={2420} label="Reception · Front desk" note="Queue, waiting time and payment. No clinical data." />
                </div>
            </Step>
        </div>

        {/* ── 02 The doctor's room ── */}
        <div className="mt-28 md:mt-40">
            <ChapterHead
                id="mc-doctor"
                n="02"
                title="The doctor's room"
                thesis="A follow-up is twenty minutes. The doctor should spend them on the patient, not on the file."
            />

            <div className="mb-16 mt-12 md:mb-20 md:mt-16">
                <Lead title="The whole journey, with one patient">
                    <p>
                        The doctor's side is designed end to end, from the first look at the day to the last check before going
                        home. To keep it concrete, every screen follows one follow-up: Aditi, 19, who comes with her mother and
                        answers question 9 of her check-in with “nearly every day”. Most of it happens at the desk. Four moments
                        happen on the phone.
                    </p>
                </Lead>
                <div className="mt-8">
                    <Journey />
                </div>
            </div>

            <Step n={1} title="The problem">
                <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-14">
                    <Lead title="The history was in the file, somewhere">
                        <p>
                            Psychiatry is long-term care. A patient might come every month for years. Before each visit the doctor
                            needs to know the current dose, how the last change went and whether things are better than in spring.
                            On paper that means turning pages while the patient waits.
                        </p>
                        <p>
                            Rating scales like PHQ-9 for depression make progress measurable, but on paper they are filled in, scored
                            and filed, and rarely seen side by side. And question 9, about thoughts of self-harm, is an answer that
                            can't be allowed to sit in a pile.
                        </p>
                    </Lead>
                    <Notes
                        title="What the doctor needs"
                        items={[
                            "How the patient has been since last time, before they sit down.",
                            "The trend, not just today's score.",
                            "Any risk raised before the visit, put in front of them straight away.",
                            "Notes that stay private, and a prescription that reaches the store without being carried.",
                        ]}
                    />
                </div>
            </Step>

            <Step n={2} title="The decisions">
                <Lead title="Move the questions before the visit, and the risk to the top">
                    <p>
                        Patients fill a short check-in on their phone before they're called in: PHQ-9, GAD-7 for anxiety, and hours of
                        sleep. The scores are waiting on the doctor's screen when the visit starts. If question 9 comes back above
                        zero, that patient moves to the top of the doctor's day.
                    </p>
                </Lead>
                <div className="mt-8">
                    <Decisions
                        items={[
                            { title: "A check-in before the visit", body: "Three short scales on the patient's phone in the waiting room. The doctor starts the session with today's scores and the change since last time." },
                            { title: "A risk alert that can't be dismissed", body: "Any answer above zero on question 9 raises a red alert on the doctor's day. It closes only when an outcome is recorded. Reception is told “see doctor first”, never the answer." },
                            { title: "The trend on the record", body: "PHQ-9 is drawn across every visit, with today's bar in black and the severity bands written underneath. Better or worse is visible at a glance." },
                            { title: "Notes private by default", body: "Session notes carry a lock and “Visible to Dr. Rao only”. The safety plan and consent sit next to the medication, where the doctor will look." },
                        ]}
                    />
                </div>
            </Step>

            <Step n={3} title="What we built">
                <Lead title="The doctor's day, with the risk first">
                    <p>
                        The home screen opens with anything that can't wait. Here a patient answered “nearly every day” to question
                        9, so the alert explains what that means, when she filled it in and where she is now. The button is to
                        start a safety assessment. The schedule follows, with each patient's check-in scores and arrows for the
                        change.
                    </p>
                </Lead>
                <div className="mt-10 grid gap-6">
                    <Detail src={img("alert")} alt="Risk alert for a positive answer to PHQ-9 question 9" w={2212} h={380} label="Risk alert" note="It says why it's there and what to do, and stays until an outcome is recorded." />
                    <Shot src={img("myday")} alt="The doctor's day with schedule and check-in scores" w={2880} h={2272} label="Doctor · My day" />
                </div>

                <div className="mt-20">
                    <Lead title="A patient record that shows the arc">
                        <p>
                            The record leads with the working diagnosis and the date it was last reviewed. Under it, PHQ-9 across
                            every visit: from 16 when she first came to 7 today. On the right, current medication with Schedule H1
                            medicines flagged, the safety plan in her own words, and what she consented to share.
                        </p>
                    </Lead>
                    <div className="mt-10">
                        <Shot src={img("record")} alt="Patient record with diagnosis, PHQ-9 trend, notes and medication" w={2880} h={2438} label="Doctor · Patient record" />
                    </div>
                    <div className="mt-6 grid gap-6 md:grid-cols-[1.6fr_1fr]">
                        <Detail src={img("phq")} alt="PHQ-9 scores across visits" w={1412} h={986} label="PHQ-9 over time" note="Today's bar in black; severity bands written out." />
                        <Detail src={img("safety")} alt="Safety plan with warning signs and emergency contact" w={760} h={536} label="Safety plan" note="Warning signs, what helps, who to call, and Tele-MANAS 14416." maxW={380} />
                    </div>
                </div>

                <div className="mt-20">
                    <Lead title="The session, and the prescription beside it">
                        <p>
                            During the visit, the check-in scores sit above the note. Mental state is a row of chips: mood, affect,
                            sleep, risk. The doctor taps them instead of typing the same words every visit. The prescription is
                            written in the same view, checked for interactions, and goes nowhere until the doctor signs. The panel
                            under it says who receives what: the store gets the prescription, reception gets the follow-up date.
                        </p>
                    </Lead>
                    <div className="mt-10">
                        <Shot src={img("session")} alt="Consultation screen with session note and prescription" w={2880} h={1920} label="Doctor · Session and prescription" />
                    </div>
                </div>

                <MoreDetail summary="The check-in and the prescription, up close">
                    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-start">
                        <Detail src={img("checkin")} alt="Check-in scores before the visit" w={1252} h={408} label="Check-in before the visit" note="Filled on the patient's phone in the waiting room." />
                        <Detail src={img("rx")} alt="Prescription with a Schedule H1 medicine" w={920} h={780} label="Prescription" note="Dose pattern, duration and quantity in one line. H1 medicines flagged before signing." maxW={460} />
                    </div>
                </MoreDetail>
            </Step>
        </div>


        {/* ── 03 Marathi scribe ── */}
        <div className="mt-28 md:mt-40">
            <ChapterHead
                id="mc-scribe"
                n="03"
                title="Marathi scribe"
                thesis="The session happens in Marathi. Writing the note shouldn't take the doctor's eyes off the patient."
            />

            <Step n={1} title="The problem">
                <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-14">
                    <Lead title="Writing the note means looking away">
                        <p>
                            Patients in Hingoli talk to the doctor in Marathi, slipping into Hindi and English mid-sentence, in the
                            way Marathwada speaks. The notes are written in English. Writing during the session means looking at
                            the page just as a patient says the hardest thing. Writing afterwards means rebuilding twenty minutes
                            from memory, with the next patient already at the door.
                        </p>
                        <p>
                            In psychiatry the exact words matter. “I'm tired of everything” and “I have no wish to live” lead to
                            different questions, and a summary written from memory tends to blur the two.
                        </p>
                    </Lead>
                    <Notes
                        title="What the doctor needs from a scribe"
                        items={[
                            "Understand Marathi the way patients actually speak it, mixed with Hindi and English.",
                            "Draft in English, in the doctor's own note structure.",
                            "Show where every line came from, so it can be checked in seconds.",
                            "Decide nothing clinical, and keep no recording.",
                        ]}
                    />
                </div>
            </Step>

            <Step n={2} title="The decisions">
                <Lead title="Ask first, draft second, keep nothing">
                    <p>
                        The scribe drafts and the doctor decides. It works under three hard rules: the patient agrees out loud
                        before it starts, every line of the draft points back to the words it came from, and the recording is gone
                        the moment the note is signed.
                    </p>
                </Lead>
                <div className="mt-8">
                    <Decisions
                        items={[
                            { title: "Consent in the patient's language", body: "The doctor reads a one-line Marathi script and logs the answer. If the patient says no, nothing is recorded and the doctor writes the note as before." },
                            { title: "Every line has a source", body: "Each sentence in the draft carries a timestamp. Tap it to see the Marathi words, the English, and an eight-second clip. Words the scribe isn't sure of are underlined." },
                            { title: "It flags, it doesn't judge", body: "Risk language is highlighted in the transcript, and the safety questions not yet asked are listed beside it. The risk level stays blank: the scribe doesn't rate risk." },
                            { title: "Signing deletes the audio", body: "Audio and transcript exist only until the note is signed. What stays on the record is the note the doctor read and approved." },
                        ]}
                    />
                </div>
            </Step>

            <Step n={3} title="What we built">
                <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-14">
                    <Lead title="Asking, in her language">
                        <p>
                            Starting the scribe opens a consent step, not a record button. It gives the doctor a line to read
                            aloud in Marathi, lists the three promises in plain words, and asks what the patient said. “She said
                            no” is as easy to choose as “Aditi agreed”, and the answer is logged with the time.
                        </p>
                    </Lead>
                    <Detail src={img("scribe-dialog")} alt="Consent step with a Marathi line to read aloud" w={1400} h={1498} bg="#F2F2F1" maxW={560} label="Consent" note="A script to read, three promises, and the patient's answer, logged." />
                </div>

                <div className="mt-20">
                    <Lead title="Listening, with a checklist beside it">
                        <p>
                            While it listens, the transcript builds in Marathi with a line of English under each turn. When Aditi
                            says she sometimes has no wish to live, the line turns red. On the right, a safety checklist marks
                            what's been covered and what hasn't been asked yet: previous attempts, access to means, who she'd
                            call tonight. It's a checklist, not a script.
                        </p>
                    </Lead>
                    <div className="mt-10">
                        <Shot src={img("scribe-listening")} alt="Scribe listening with live Marathi transcript and safety checklist" w={2880} h={2164} label="Doctor · Scribe listening" note="Recording time, languages heard and consent are always on screen." />
                    </div>
                    <div className="mt-6 grid gap-6 md:grid-cols-[1.6fr_1fr] md:items-start">
                        <Detail src={img("scribe-transcript")} alt="Live transcript in Marathi with English under each line" w={1412} h={1504} label="Live transcript" note="Her words in Marathi, with the English underneath." />
                        <Detail src={img("scribe-safety")} alt="Safety questions covered and not yet asked" w={760} h={780} label="Safety questions" note="Covered, with the time. Or not asked yet." maxW={380} />
                    </div>
                </div>

                <div className="mt-20">
                    <Lead title="A draft to check, not a note to trust">
                        <p>
                            When the doctor stops, the scribe drafts the note in the clinic's structure: how she's been, risk,
                            family, plan. Every line has a timestamp. Selecting one opens the source, her exact words with a
                            play button. One uncertain word is underlined in amber. Anything not discussed is called out before
                            signing. The risk level is three empty choices with one line under them: “You decide.”
                        </p>
                    </Lead>
                    <div className="mt-10">
                        <Shot src={img("scribe-review")} alt="Reviewing the scribe's draft note with its source" w={2880} h={1920} label="Doctor · Review the draft" />
                    </div>
                    <div className="mt-6 grid gap-6 md:grid-cols-[1.6fr_1fr] md:items-start">
                        <Detail src={img("scribe-note")} alt="Draft note with a timestamp on every line" w={1372} h={1164} label="The draft" note="Timestamps on every line, one word to check, and the gaps spelled out." />
                        <Detail src={img("scribe-source")} alt="Source of a line: the Marathi quote and a play button" w={800} h={476} label="Source · 01:41" note="Her words, the translation, and eight seconds of audio until you sign." maxW={400} />
                    </div>
                </div>

                <MoreDetail summary="The session screen behind the consent step">
                    <Shot src={img("scribe-consent")} alt="Session screen with the consent step open" w={2880} h={1920} label="Before recording" note="Nothing is recorded, and the note stays empty, until consent is logged." />
                </MoreDetail>
            </Step>
        </div>

        {/* ── 04 After the visit ── */}
        <div className="mt-28 md:mt-40">
            <ChapterHead
                id="mc-after"
                n="04"
                title="After the visit"
                thesis="Signing the note isn't the end. The visit is over when every desk knows its part and the next step is on the calendar."
            />

            <Step n={1} title="The problem">
                <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-14">
                    <Lead title="The riskiest week is the one after">
                        <p>
                            After a visit like Aditi's, three things have to happen: reception books the follow-up, the store
                            dispenses the medicine, and someone checks on her before she comes back. On paper each one depends on
                            the doctor remembering to say it, to the right person, without saying too much.
                        </p>
                        <p>
                            Then the week passes. The safety call happens from home in the evening, the next check-in arrives on her
                            phone, and none of it is in the file when she walks in again.
                        </p>
                    </Lead>
                    <Notes
                        title="What the doctor needs after a visit"
                        items={[
                            "One place to close the visit, so nothing depends on memory.",
                            "Each desk told its part, and only its part.",
                            "Everything from the week in one view before the next visit.",
                            "A last look at what's still open before going home.",
                        ]}
                    />
                </div>
            </Step>

            <Step n={2} title="The decisions">
                <Lead title="Close the loop on screen, not in conversation">
                    <p>
                        Closing a visit is a screen of its own. It shows what each desk will receive before anything is sent, and an
                        alert only goes away once an outcome is written down.
                    </p>
                </Lead>
                <div className="mt-8">
                    <Decisions
                        items={[
                            { title: "Who's told what, before it's sent", body: "Reception gets a date and a fee. The store gets the prescription. Aditi gets an SMS with her date and Tele-MANAS 14416. Her mother gets the printed safety plan." },
                            { title: "Follow-up suggested by the risk", body: "With question 9 at 3, the next visit is suggested within a week. The doctor can choose a later date and says why." },
                            { title: "Small supplies when risk is up", body: "Seven days of tablets, not thirty. The rest comes with the next visit. The prescription shows the reason." },
                            { title: "Alerts close with an outcome", body: "The question 9 alert keeps a timeline: raised, assessed, what was decided. An alert without an outcome stays on My day." },
                        ]}
                    />
                </div>
            </Step>

            <Step n={3} title="What we built">
                <Lead title="Closing Aditi's visit">
                    <p>
                        The signed note sits at the top with the risk level the doctor set and a reminder that the audio is gone.
                        Below it, four follow-up dates with one week picked, a safety call for Thursday evening that will remind the
                        doctor's phone, and the seven-day prescription already sent. On the right, what each person will hear.
                    </p>
                </Lead>
                <div className="mt-10">
                    <Shot src={img("closevisit")} alt="Closing the visit: signed note, follow-up, safety call and who's told what" w={2880} h={1956} label="Doctor · Close the visit" note="Every desk's part, shown before it's sent." />
                </div>

                <div className="mt-20">
                    <Lead title="One week on, before she walks in">
                        <p>
                            On the morning of her follow-up, the outcomes view puts the week in order: PHQ-9 down from 18 to 13,
                            question 9 down from 3 to 1, the safety call logged from the phone on Thursday, the check-in she filled
                            at 09:12. The card on the right says what to ask today. Question 9 is still above zero, so the alert is
                            back, but quieter: ask in the session, no hold at the desk.
                        </p>
                    </Lead>
                    <div className="mt-10">
                        <Shot src={img("between")} alt="Outcomes between visits: PHQ-9 trend, events since the last visit and today's visit" w={2880} h={2330} label="Doctor · Between visits" note="The week between visits, in the order it happened." />
                    </div>
                </div>

                <div className="mt-20">
                    <Lead title="Before you close the day">
                        <p>
                            At 7:40 pm the doctor gets one list of what's still open: a draft note to sign, a reply reception is
                            waiting for, a lab result to mark as seen. Tomorrow's patients follow, with the check-ins that have
                            already come in. The privacy card confirms no session audio is left anywhere. Nothing here stops the
                            doctor leaving. It just won't be forgotten.
                        </p>
                    </Lead>
                    <div className="mt-10">
                        <Shot src={img("endofday")} alt="End of day: still open, tomorrow's list, calls this week and privacy" w={2880} h={2124} label="Doctor · End of day" />
                    </div>
                </div>
            </Step>
        </div>

        {/* ── 05 The doctor's phone ── */}
        <div className="mt-28 md:mt-40">
            <ChapterHead
                id="mc-phone"
                n="05"
                title="The doctor's phone"
                thesis="The desk is where the work happens. The phone handles the few moments that can't wait for it."
            />

            <Step n={1} title="The problem">
                <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-14">
                    <Lead title="One doctor, and not always at the desk">
                        <p>
                            A solo psychiatrist can't be at the desk computer for everything. Aditi's alert came in while the doctor
                            was with someone else. Sana's prescription was waiting while the doctor was between rooms. The safety
                            call happened at six in the evening, from home.
                        </p>
                        <p>
                            Shrinking the whole system onto a phone would make it worse at all of these. Notes, scribe review and dose
                            changes need a big screen and a quiet room.
                        </p>
                    </Lead>
                    <Notes
                        title="What the phone is for"
                        items={[
                            "Seeing the day and anything urgent in it.",
                            "Acting on a risk alert from another room.",
                            "Signing a prescription that's already drafted.",
                            "Logging a call while it's fresh.",
                        ]}
                    />
                </div>
            </Step>

            <Step n={2} title="The decisions">
                <Lead title="A companion, not a smaller desk">
                    <p>
                        I kept the phone to four jobs and made each one finish in a few taps. Anything that changes the treatment
                        stays on the desk, where there's room to read it properly.
                    </p>
                </Lead>
                <div className="mt-8">
                    <Decisions
                        items={[
                            { title: "Four jobs, one tab bar", body: "Today, Patients, Alerts and More. The alert card opens the day, the same way it does on the desk." },
                            { title: "Sign, don't edit", body: "The phone signs a prescription the doctor already drafted, with a PIN. Changing a dose means going back to the desk." },
                            { title: "Log a call in three taps", body: "Answered, better or worse, using the plan. One line of note, which the doctor can dictate in Marathi." },
                            { title: "Same components, same rules", body: "Badges, buttons and colours come from the desk's design system, and so does privacy: scores on the doctor's phone only." },
                        ]}
                    />
                </div>
            </Step>

            <Step n={3} title="What we built">
                <Lead title="The four moments, on the phone">
                    <p>
                        Five screens cover the moments in Aditi's journey that happen away from the desk: the alert at 10:53, her
                        check-in a tap later, a quick signature for Sana's prescription, Thursday's safety call, and the end-of-day
                        list on the way out.
                    </p>
                </Lead>
                <div className="mt-10">
                    <Phones />
                </div>
            </Step>
        </div>

        {/* ── 06 Medical store ── */}
        <div className="mt-28 md:mt-40">
            <ChapterHead
                id="mc-store"
                n="06"
                title="Medical store"
                thesis="The store should dispense exactly what was signed, and know before the patient does if it can't."
            />

            <Step n={1} title="The problem">
                <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-14">
                    <Lead title="A handwritten slip, carried across the room">
                        <p>
                            The clinic's store is a few steps from the doctor's door, but the prescription still travelled on paper.
                            Handwriting gets misread. Clonazepam and other Schedule H1 medicines have to be entered in a register by
                            hand, with the patient, the prescriber and the quantity.
                        </p>
                        <p>
                            Stock lived in a notebook. Running out of lithium or an antipsychotic isn't an inconvenience in
                            psychiatry: a missed week can undo months of progress.
                        </p>
                    </Lead>
                    <Notes
                        title="What the pharmacist needs"
                        items={[
                            "The signed prescription, the moment it's signed.",
                            "Whether it can be filled in full, before the patient reaches the counter.",
                            "The H1 register kept without a second book.",
                            "Warning on low stock and near-expiry batches, while there's time to reorder.",
                        ]}
                    />
                </div>
            </Step>

            <Step n={2} title="The decisions">
                <Lead title="The prescription is the order">
                    <p>
                        A signed prescription lands in the store's queue straight away, already checked against stock. Dispensing
                        writes the H1 entry and takes the stock down. The store sees what it needs to fill the order, and no more.
                    </p>
                </Lead>
                <div className="mt-8">
                    <Decisions
                        items={[
                            { title: "No signature, no dispense", body: "The queue only holds prescriptions the doctor has signed. Counter sales are a separate button, so the two never mix." },
                            { title: "Stock checked on arrival", body: "Each prescription arrives with a verdict: “All in stock”, “H1 register entry”, or “Short by 12” with a Part-fill button." },
                            { title: "The H1 register writes itself", body: "Dispensing an H1 medicine logs patient, prescriber and quantity from the same record. The count on the shelf is checked against it." },
                            { title: "The store doesn't see the diagnosis", body: "Prescription, name, age and allergies. Not the diagnosis, not the session note." },
                        ]}
                    />
                </div>
            </Step>

            <Step n={3} title="What we built">
                <Lead title="A queue and a shelf, on one screen">
                    <p>
                        The pharmacist's screen leads with the prescriptions waiting, newest first, each with its stock verdict and
                        one button. Below, the stock that needs attention: what's under its reorder level, which batch expires in 54
                        days, and whether the H1 count matches the register.
                    </p>
                </Lead>
                <div className="mt-10">
                    <Shot src={img("store")} alt="Medical store dispense queue and stock" w={2880} h={2196} label="Medical store · Dispense queue" />
                </div>
                <MoreDetail summary="The queue and the stock list, up close">
                    <div className="grid gap-6">
                        <Detail src={img("dispense")} alt="Prescriptions waiting to dispense with stock check" w={2212} h={618} label="Waiting to dispense" note="Every row says whether it can be filled before anyone walks to the shelf." />
                        <Detail src={img("stock")} alt="Stock to watch with batch and expiry" w={1492} h={702} label="Stock to watch" note="Reorder level, expiry, and the H1 count against the register." maxW={746} />
                    </div>
                </MoreDetail>
            </Step>
        </div>

        {/* ── The system ── */}
        <section id="mc-system" className="mt-28 scroll-mt-28 border-t border-white/10 pt-14 md:mt-40">
            <RevealOnScroll>
                <p className="text-[13px] uppercase tracking-[0.2em] text-white/35">The visual system</p>
                <h2 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-0.03em] text-white md:text-[44px]">
                    Quiet by default, so the red means something.
                </h2>
                <p className="mt-4 max-w-3xl text-[16px] leading-[1.75] text-white/60 md:text-[17px]">
                    A psychiatry clinic is not a place for a loud interface. The whole product is greys, with colour kept for status
                    alone. When red appears, it's because someone may be at risk, and it shows up on a screen that is otherwise calm.
                </p>
            </RevealOnScroll>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
                {[
                    {
                        t: "Colour only for status",
                        b: "Green for done, amber for waiting, blue for in progress, red for risk. Every pill also says it in words, so colour is never the only signal.",
                        swatch: (
                            <div className="flex flex-wrap gap-2">
                                {[["Seen", "#E6F4EC", "#1D7348"], ["Waiting", "#FBF1DE", "#94600F"], ["In session", "#EAF0FB", "#2C56A8"], ["See first", "#FCE9E9", "#B4231F"]].map(([l, bg, fg]) => (
                                    <span key={l} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium" style={{ background: bg, color: fg }}>
                                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: fg }} />
                                        {l}
                                    </span>
                                ))}
                            </div>
                        ),
                    },
                    {
                        t: "Numbers line up",
                        b: "Doses, times, tokens and amounts are set in a monospaced face, so “1-0-0”, “09:30” and “₹1,200” scan down a column without the eye jumping.",
                        swatch: <p className="font-mono text-[17px] font-semibold tracking-tight text-[#161616]">1-0-0 · 09:30 · ₹1,200</p>,
                    },
                    {
                        t: "One shell, three roles",
                        b: "Reception, doctor and store share the same sidebar, search and layout. Each role's menu holds only its own work, so a new person on any desk learns one system.",
                        swatch: (
                            <div className="flex flex-wrap gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[#55554F]">
                                {["Reception", "Doctor", "Medical store"].map((r) => (
                                    <span key={r} className="rounded-full border border-[#D4D4D2] bg-white px-3 py-1">{r}</span>
                                ))}
                            </div>
                        ),
                    },
                ].map((c) => (
                    <RevealOnScroll key={c.t}>
                        <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-white/10">
                            <div className="mc-stage flex min-h-[110px] items-center px-6 py-6">{c.swatch}</div>
                            <div className="p-6">
                                <p className="text-[17px] font-medium text-white">{c.t}</p>
                                <p className="mt-2 text-[14px] leading-6 text-white/55">{c.b}</p>
                            </div>
                        </div>
                    </RevealOnScroll>
                ))}
            </div>
        </section>

        {/* ── Ending ── */}
        <section id="mc-end" className="mt-28 scroll-mt-28 border-t border-white/10 pt-14 md:mt-40">
            <RevealOnScroll>
                <h2 className="text-[30px] font-semibold leading-tight tracking-[-0.03em] text-white md:text-[44px]">
                    Where it landed, and what it taught me
                </h2>
            </RevealOnScroll>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
                <RevealOnScroll>
                    <div className="h-full rounded-[20px] border p-6" style={{ borderColor: `${ACCENT}55`, background: `${ACCENT}10` }}>
                        <p className="mc-accent-text text-[12px] uppercase tracking-[0.18em]">Status</p>
                        <p className="mt-3 text-[17px] font-medium text-white">In development</p>
                        <p className="mt-2 text-[14px] leading-6 text-white/55">
                            Designed in a month and handed over to the developers, who are building it now. It isn't in use at the
                            clinic yet, so there are no results to quote.
                        </p>
                    </div>
                </RevealOnScroll>
                <RevealOnScroll>
                    <div className="h-full rounded-[20px] border border-white/10 p-6">
                        <p className="text-[12px] uppercase tracking-[0.18em] text-white/35">What we'll watch once it's live</p>
                        <ul className="mt-3 space-y-2 text-[14px] leading-6 text-white/65">
                            <li>· How long a signed prescription waits at the store.</li>
                            <li>· How many patients finish the check-in before they're called.</li>
                            <li>· How often a core medicine runs out.</li>
                            <li>· Whether every question-9 alert ends with a recorded outcome.</li>
                            <li>· How much of the scribe's draft the doctor changes before signing.</li>
                            <li>· How many safety calls are logged the same evening.</li>
                        </ul>
                    </div>
                </RevealOnScroll>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                    ["Privacy is a layout decision", "Leaving the diagnosis off reception's screen did more for privacy than any policy could. If it isn't on the screen, nobody has to remember not to look."],
                    ["Give the risk its own colour", "Keeping red for one job, a patient who may be in danger, is what makes the alert impossible to miss."],
                    ["Join the desks with the record", "The prescription, the register and the stock count are one record now, not three notebooks."],
                    ["Let the AI draft, never decide", "The scribe earns trust by showing its sources and leaving the risk level blank. The doctor signs every word."],
                    ["A visit isn't over at the signature", "Designing the close-out, the week between and the end of day showed where follow-up used to depend on memory."],
                    ["The phone is for moments", "Choosing four jobs for the phone, and leaving everything else on the desk, made each of them faster than a full mobile app would."],
                ].map(([t, b]) => (
                    <RevealOnScroll key={t}>
                        <div className="h-full rounded-[20px] border border-white/10 p-6">
                            <p className="text-[17px] font-medium text-white">{t}</p>
                            <p className="mt-2 text-[14px] leading-6 text-white/55">{b}</p>
                        </div>
                    </RevealOnScroll>
                ))}
            </div>

            <RevealOnScroll>
                <Link
                    to={v1Path("/projects/talentaxis")}
                    className="group mt-14 flex flex-col gap-6 overflow-hidden rounded-[24px] border border-white/10 p-6 transition-colors hover:border-white/25 md:flex-row md:items-center md:p-8"
                >
                    <img src="/covers/talentaxis.webp" alt="" className="h-40 w-full rounded-[16px] object-cover md:h-32 md:w-56" />
                    <div className="flex-1">
                        <p className="text-[12px] uppercase tracking-[0.18em] text-white/35">Next case study · 2026</p>
                        <p className="mt-2 text-[22px] font-medium text-white">TalentAxis, Recruiter App</p>
                        <p className="mt-1 text-[14px] leading-6 text-white/50">
                            A recruiter app that sorts the day by what can't wait, with AI matching you can question.
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-2 text-[14px] text-white/60 group-hover:text-white">
                        Open case study <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                </Link>
            </RevealOnScroll>
        </section>
    </article>
);

/* Sidebar chapters for ProjectDetail, highlighted as you scroll. */
const navItems = [
    { id: "mc-top", label: "Overview" },
    { id: "mc-desk", label: "Front desk" },
    { id: "mc-doctor", label: "Doctor's room" },
    { id: "mc-scribe", label: "Marathi scribe" },
    { id: "mc-after", label: "After the visit" },
    { id: "mc-phone", label: "Doctor's phone" },
    { id: "mc-store", label: "Medical store" },
    { id: "mc-system", label: "Visual system" },
    { id: "mc-end", label: "Where it landed" },
];

export const ManasSidebar = () => {
    const [active, setActive] = useState(navItems[0].id);
    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
            { rootMargin: "-20% 0px -60% 0px" },
        );
        navItems.forEach((n) => {
            const el = document.getElementById(n.id);
            if (el) io.observe(el);
        });
        return () => io.disconnect();
    }, []);
    return (
        <>
            {navItems.map((n, i) => {
                const on = active === n.id;
                return (
                    <div
                        key={n.id}
                        onClick={() => document.getElementById(n.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                        className={`case-study-chapter flex cursor-pointer items-start gap-3 py-1 transition-all duration-300 ${on ? "is-active opacity-100" : "opacity-40 hover:opacity-65"}`}
                    >
                        <span className="flex-shrink-0 pt-px text-[13px] font-light tabular-nums" style={{ color: on ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.3)" }}>
                            {String(i).padStart(2, "0")}
                        </span>
                        <span className="text-[13px] font-light uppercase leading-tight tracking-[0.12em]" style={{ color: on ? "#fff" : "rgba(255,255,255,0.5)" }}>
                            {n.label}
                        </span>
                    </div>
                );
            })}
        </>
    );
};
