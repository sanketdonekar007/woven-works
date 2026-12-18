import { TalentAxisPrototype } from "@/components/TalentAxisPrototype";
import { TALENTAXIS_LIVE_URL } from "@/data/talentaxisPrototype";
import type { CustomStudy } from "./caseTypes";

/* TalentAxis in the v2 case study layout. Same story and screens as the
   current page (components/TalentAxisCaseStudy.tsx): the brief, three
   chapters of problem → decisions → what we built, the three apps, the
   working prototype, and where it landed. */

const img = (name: string) => `/talentaxis/${name}.webp`;
const proto = (n: number) => `/talentaxis/proto/${String(n).padStart(2, "0")}.webp`;

type Shot = { src: string; alt: string; label?: string; note?: string };

/* Phone screens on a light band, each at a readable size. */
const Phones = ({ shots, small = false }: { shots: Shot[]; small?: boolean }) => (
  <div className={`cs-phones${small ? " cs-phones--small" : ""}`}>
    {shots.map((s) => (
      <figure key={s.src} className="cs-phone">
        <img src={s.src} alt={s.alt} loading="lazy" />
        {s.label && (
          <figcaption>
            <b>{s.label}</b>
            {s.note && <span>{s.note}</span>}
          </figcaption>
        )}
      </figure>
    ))}
  </div>
);

const Decisions = ({ items }: { items: { title: string; body: string }[] }) => (
  <div className="cs-cards">
    {items.map((d, i) => (
      <article key={d.title}>
        <span className="cs-tag cs-tag--accent">Decision {i + 1}</span>
        <h4>{d.title}</h4>
        <p>{d.body}</p>
      </article>
    ))}
  </div>
);

const List = ({ items, numbered = false }: { items: string[]; numbered?: boolean }) => {
  const Tag = numbered ? "ol" : "ul";
  return (
    <Tag className={`cs-list${numbered ? " cs-list--num" : ""}`}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </Tag>
  );
};

export const talentAxisV2: CustomStudy = {
  links: [{ text: "Visit the live product", url: TALENTAXIS_LIVE_URL }],
  chapters: [
    {
      id: "ta-brief",
      title: "The brief",
      segments: [
        {
          body: (
            <>
              <p className="cs-lead">A recruiter's day, sorted by what can't wait.</p>
              <p>
                TalentAxis is RedBeryl's hiring platform for in-house teams and staffing agencies. The web app covers the whole
                hiring process. On a phone, between two interviews, a recruiter needs to know one thing: what needs me right now?
              </p>
              <p>
                Candidate, Recruiter and Super Admin, drawn as one system, down to the awkward moments: an expired trial, the last
                admin who can't be removed, a job taken down by moderation, a candidate's consent running out.{" "}
                <b>The ask: put the whole hiring loop in a recruiter's pocket, without shrinking the website onto a phone.</b>
              </p>
            </>
          ),
          wide: (
            <div className="cs-metrics">
                <div>
                  <strong>3</strong>
                  <b>Apps</b>
                  <p>Candidate, Recruiter and Super Admin.</p>
                </div>
                <div>
                  <strong>3</strong>
                  <b>Platforms</b>
                  <p>Web, iOS and Android.</p>
                </div>
                <div>
                  <strong>1</strong>
                  <b>Component set</b>
                  <p>Shared by all three apps.</p>
                </div>
            </div>
          ),
        },
      ],
    },

    /* ── 01 Dashboard ── */
    {
      id: "ta-dashboard",
      title: "Dashboard",
      segments: [
        {
          label: "The problem",
          body: (
            <>
              <p className="cs-lead">
                The first screen should answer one question: what needs me right now? Not how much, but what.
              </p>
              <p>
                <b>Hiring happens in the gaps.</b> Recruiters spend their day in calls and interviews. They open the app for a
                minute in between, often one-handed, and that minute decides whether an offer gets approved today or a panel waits
                until tomorrow. A home screen of totals makes them go hunting. A count of things waiting is a number, not a to-do
                list.
              </p>
              <h4 className="cs-sub">What a recruiter needs in that minute</h4>
              <List
                numbered
                items={[
                  "What's waiting on me, and a way to deal with it without opening five screens.",
                  "When the next interview is, with the link and the brief.",
                  "How each open role is doing, because that's what hiring managers ask.",
                  "A screen that still makes sense on a first day, a quiet day, or with no signal.",
                ]}
              />
            </>
          ),
        },
        {
          label: "The decisions",
          body: (
            <p>
              <b>Lead with the work, then the numbers.</b> I built the screen around a “Waiting on you” list with the action right
              on the card. The numbers shrank to four small tiles with a trend line each. Everything else had to earn its place by
              answering “what do I do next?”
            </p>
          ),
          wide: (
            <Decisions
              items={[
                { title: "Waiting on you, with the action on the card", body: "Approve an offer or write feedback without opening anything. Each card says why it's there: “₹22 LPA · 8% above band · raised by Priya Nair”." },
                { title: "Your jobs, with pipeline health", body: "Each open role shows a bar and a plain status: “2 of 3 openings left”, “needs sourcing”. The answer to “how's that role going?” is on the home screen." },
                { title: "The next interview, with Join and View brief", body: "Twenty-five minutes before a call is when you need the link and the brief. Both are one tap from the dashboard." },
                { title: "Tabs for where the day goes", body: "Dashboard, Jobs, Candidates, Interviews, Profile. Creating anything lives in the + in the header, so it doesn't cost a tab." },
              ]}
            />
          ),
        },
        {
          label: "What we built",
          body: (
            <>
              <p>
                <b>A morning, at a glance.</b> From the top: four numbers with their trend, the next interview with Join and View
                brief, three things waiting with their buttons, then each open job with its pipeline health. A recruiter can clear
                the urgent part of the day without scrolling past the second card.
              </p>
              <p>
                “See all” opens the whole queue, grouped by what kind of decision it is, and the cards keep their buttons. The + in
                the header opens one sheet for every kind of “new”: a job, a candidate, an interview.
              </p>
            </>
          ),
          wide: (
            <Phones
              shots={[
                { src: proto(1), alt: "Waiting on you: offers, feedback and booked slots", label: "Waiting on you" },
                { src: proto(0), alt: "The recruiter dashboard", label: "Dashboard" },
                { src: proto(25), alt: "Create sheet with quick actions", label: "Create" },
              ]}
            />
          ),
        },
        {
          label: "Every state",
          body: (
            <p>
              <b>One screen, eleven versions.</b> A dashboard is only as good as its worst day. I drew it for a brand-new workspace
              with nothing in it, a slow load, a clear queue, no signal, a trial about to end, and for an interviewer who should only
              see their own interviews. Each one keeps the same layout, so nothing jumps when the real data arrives.
            </p>
          ),
          wide: (
            <Phones
              small
              shots={[
                { src: img("state-setup"), alt: "Dashboard for a new workspace", label: "New workspace", note: "A setup checklist instead of empty tiles." },
                { src: img("state-loading"), alt: "Dashboard loading", label: "Loading", note: "Skeletons while the numbers load." },
                { src: img("state-allclear"), alt: "Dashboard with nothing waiting", label: "All clear", note: "Says so, then offers the new applicants." },
                { src: img("state-offline"), alt: "Dashboard offline", label: "Offline", note: "Shows what loaded at 9:12; actions sync later." },
                { src: img("state-trial"), alt: "Dashboard with trial ending", label: "Trial ending", note: "A banner, not a wall." },
                { src: img("state-interviewer"), alt: "Dashboard for an interviewer", label: "Interviewer", note: "View-only: their interviews and feedback." },
              ]}
            />
          ),
        },
      ],
    },

    /* ── 02 AI matching ── */
    {
      id: "ta-matching",
      title: "AI matching",
      segments: [
        {
          label: "The problem",
          body: (
            <>
              <p className="cs-lead">
                A fit score is a suggestion. The screen should make it easy to agree with it, and just as easy to disagree.
              </p>
              <p>
                <b>A number on its own doesn't get trusted.</b> AI ranking is how a recruiter gets from hundreds of applicants to the
                ten worth a call. But a bare “92” hides the part that matters. Recruiters don't hire on totals. They want to know what
                this person has, what they're missing, and whether the missing part matters for this job. If they can't see that,
                they either ignore the score or follow it blindly. Neither is good.
              </p>
              <h4 className="cs-sub">What recruiters needed from a score</h4>
              <List
                numbered
                items={[
                  "Every factor on the same scale, so the weak spot shows at a glance.",
                  "The gaps shown as clearly as the matches, not in small print.",
                  "A sense of rank: 92 out of what, against how many applicants?",
                  "Control over what matters for this job, and the decision left with them.",
                ]}
              />
            </>
          ),
        },
        {
          label: "The decisions",
          body: (
            <p>
              <b>Show the evidence, keep the decision with people.</b> The score stays, because it's a fast way to sort. Everything
              around it is there to be checked: one scale for every factor, what matched and what didn't side by side, and weights
              the recruiter can change for this job. The last line on the screen says it plainly: scores are suggestions.
            </p>
          ),
          wide: (
            <Decisions
              items={[
                { title: "Every factor on one scale", body: "Skills 96%, experience 90%, domain 72%. The weak spot is visible in a glance, and coloured differently." },
                { title: "What matched, and the gaps, with equal weight", body: "“No fintech or payments experience” sits in its own card, not in small print. A recruiter can raise it in the interview." },
                { title: "Weights the recruiter owns", body: "Skills 40%, experience 25%, domain 15%, location 10%, salary 10%, per job. Apply re-ranks the list straight away." },
                { title: "The decision next to the reason", body: "Every match has two buttons side by side: “Why 92?” and “Add to pipeline”. The recruiter decides about the candidate, not about the AI." },
              ]}
            />
          ),
        },
        {
          label: "What we built",
          body: (
            <>
              <p>
                <b>A score you can argue with.</b> The match breakdown opens with the score and where it ranks: #1 of 64 applicants.
                Under it, each factor as a bar, then two short lists, what matched and the gaps. At the very bottom, one line:
                “Scores are suggestions. Final decisions are made by your team.”
              </p>
              <p>
                <b>Matches you can act on from the list.</b> The matches list splits into Strong, Good, and Already in pipeline, so
                nobody gets suggested twice. Passive candidates, people not looking, get “Invite to apply” instead of “Add to
                pipeline”, because adding them to a pipeline they never applied to would be odd for everyone.
              </p>
            </>
          ),
          wide: (
            <Phones
              shots={[
                { src: proto(24), alt: "Candidate profile with a fit score of 92", label: "Candidate profile", note: "The score is the first thing a recruiter sees." },
                { src: proto(5), alt: "Match breakdown for a score of 92", label: "Match breakdown" },
                { src: proto(4), alt: "AI matches for a job", label: "AI matches", note: "38 strong matches across the database and two talent pools." },
                { src: proto(6), alt: "Matching weights", label: "Matching weights", note: "Tune what matters for this job. Re-ranks instantly." },
              ]}
            />
          ),
        },
        {
          label: "AI that shows its work",
          body: (
            <>
              <p>
                <b>Every claim shows where it came from.</b> On a candidate's profile, AI insights has three tabs: Summary,
                Evaluation, Evidence. Evidence lists where each claim came from: a line in the résumé, something said in interview
                round 1, a portfolio link. If the AI says someone built a design system, you can see who said so.
              </p>
              <p>
                <b>The AI asks before it writes.</b> Writing a job description works the same way. The AI asks first: which client,
                what budget, which must-haves. The recruiter answers in a chat, then edits a real draft, step by step, before
                reviewing and publishing. It never posts anything on its own.
              </p>
            </>
          ),
          wide: (
            <Phones
              shots={[
                { src: img("ai-evidence"), alt: "AI insights evidence tab", label: "AI insights · Evidence" },
                { src: img("ai-jd-chat"), alt: "Writing a job description with AI", label: "Write with AI", note: "The assistant asks follow-ups before drafting." },
                { src: proto(34), alt: "AI-drafted job description, ready to edit", label: "Edit the AI draft", note: "Change the tone or regenerate. Nothing is posted yet." },
              ]}
            />
          ),
        },
      ],
    },

    /* ── 03 Pipeline & interviews ── */
    {
      id: "ta-interviews",
      title: "Pipeline & interviews",
      segments: [
        {
          label: "The problem",
          body: (
            <>
              <p className="cs-lead">A pipeline card should say who's stuck, and who they're waiting on.</p>
              <p>
                <b>Most of hiring is waiting on someone else.</b> A candidate waits on the panel. The panel waits on the recruiter.
                The recruiter waits on the candidate to say whether Thursday at 11 works. Experience, notice period and salary are
                all on the profile already; what a recruiter scans a pipeline for is movement: who's booked, who's overdue, who
                hasn't replied.
              </p>
              <p>
                Scheduling is where most of that waiting starts. When the recruiter picks a slot, every interview begins with a few
                messages back and forth.
              </p>
              <h4 className="cs-sub">What recruiters needed</h4>
              <List
                numbered
                items={[
                  "See at a glance which candidates are stuck, and on whom.",
                  "Know when feedback is overdue, and whose it is.",
                  "Schedule without the back-and-forth.",
                  "Do all of it one-handed, with the main button in reach.",
                ]}
              />
            </>
          ),
        },
        {
          label: "The decisions",
          body: (
            <p>
              <b>Put the next step on the card, and let candidates book.</b> Each card says where that candidate is stuck, in
              words: “Booked by candidate”, “Feedback due”, “Booking link sent”, with the person or deadline underneath. And when
              it's time to schedule, the recommended option is to stop picking times at all: send the candidate the panel's common
              free slots and let them choose.
            </p>
          ),
          wide: (
            <Decisions
              items={[
                { title: "Cards show the next step and who owns it", body: "“Feedback due · Waiting on Saurabh Tenpe”. “Booking link sent · Link expires in 48 h”. The pipeline reads like a to-do list." },
                { title: "Swipe to advance or reject, with undo", body: "The fastest way through a stage. The screen says which way is which: right to advance, left to reject. A rejection can be undone." },
                { title: "Self-booking links, recommended", body: "The candidate picks from slots the whole panel has free. The link expires, and the candidate gets a reminder after 24 hours if they haven't booked." },
                { title: "Scheduling in four short steps", body: "Candidate and round, panel, how to book, confirm. Each step fits on one screen with the button in reach." },
              ]}
            />
          ),
        },
        {
          label: "What we built",
          body: (
            <>
              <p>
                <b>A pipeline that reads like a to-do list.</b> Stages run across the top with their counts. Every card carries the
                fit score, a status in plain words, how long it's been in the stage, and a last line that names who or what it's
                waiting on. The three dots move a candidate to another stage in one step.
              </p>
              <p>
                <b>Scheduling, one step at a time.</b> The four steps share one layout: a progress bar, one decision, one button at
                the thumb. Picking a time is still there for the recruiter who wants it, with busy slots crossed out from everyone's
                synced calendars. But the self-booking link is the recommended path, because it takes the recruiter out of the
                middle.
              </p>
            </>
          ),
          wide: (
            <>
              <Phones
                shots={[
                  { src: proto(8), alt: "The pipeline, by stage", label: "Pipeline · Interview stage" },
                  { src: proto(20), alt: "Booking link sent, waiting for the candidate to book", label: "Waiting on a booking" },
                  { src: proto(22), alt: "Feedback scorecard", label: "Feedback scorecard", note: "It stays on the dashboard as “Feedback due” until it's written." },
                ]}
              />
              <div className="cs-wide">
                <Phones
                  shots={[
                    { src: proto(15), alt: "Schedule step 1: candidate and round", label: "1 · Candidate & round" },
                    { src: proto(16), alt: "Schedule step 2: panel", label: "2 · Panel" },
                    { src: proto(17), alt: "Schedule step 3: how to book", label: "3 · How to book", note: "Self-booking is the recommended option." },
                    { src: proto(19), alt: "Schedule step 4: booking link", label: "4 · Send the link", note: "Expiry, a message, and a 24-hour reminder." },
                  ]}
                />
              </div>
            </>
          ),
        },
        {
          label: "The other end",
          body: (
            <p>
              <b>The other end of the link.</b> The booking link opens in the Candidate app. The candidate sees the company, the
              round, who they'll meet and how long it takes, then picks a slot. It's confirmed straight away, and the recruiter's
              pipeline card shows “Booked by candidate”. Nobody sent a message.
            </p>
          ),
          wide: (
            <Phones
              shots={[
                { src: img("cand-booking"), alt: "Candidate app: book your interview", label: "Candidate app · Book" },
                { src: img("cand-booked"), alt: "Candidate app: interview booked", label: "Candidate app · Booked" },
                { src: img("calendar-week"), alt: "Interviews calendar, week view", label: "Interviews · week", note: "Every panel, every round, by day." },
                { src: proto(18), alt: "Pick a time from common free slots", label: "Pick a time", note: "Common free slots; busy ones crossed out." },
              ]}
            />
          ),
        },
      ],
    },

    /* ── The wider system ── */
    {
      id: "ta-system",
      title: "Three apps, one loop",
      segments: [
        {
          body: (
            <p>
              The recruiter app is the one I've shown, but it only works because the other two answer it. A booking link sent from a
              pipeline lands in the Candidate app. A company the recruiter works for was verified in Super Admin. All three share one
              component set and the same habit: lead with what needs attention.
            </p>
          ),
          wide: (
            <Phones
              shots={[
                { src: img("cand-home"), alt: "Candidate app home screen", label: "Candidate · 11 flows", note: "Find and apply for jobs, track applications, book interviews straight from email links, compare and accept offers." },
                { src: proto(0), alt: "Recruiter app home screen", label: "Recruiter · 25 flows", note: "Jobs and the AI job builder, candidates and résumé parsing, AI matching, pipeline, interviews, offers, onboarding, reports." },
                { src: img("admin-overview"), alt: "Super Admin app home screen", label: "Super Admin · 15 flows", note: "Tenants and employer verification, plans and credits, moderation, templates, audit logs, system health." },
              ]}
            />
          ),
        },
      ],
    },

    /* ── Working prototype (styled for a dark page, so it sits in a dark band) ── */
    {
      id: "ta-prototype",
      title: "Prototype",
      dark: true,
      bare: true,
      segments: [{ wide: <TalentAxisPrototype accentColor="#1A8CFF" /> }],
    },

    /* ── Ending ── */
    {
      id: "ta-end",
      title: "Where it landed",
      outcome: true,
      segments: [
        {
          body: (
            <>
              <p>
                <b>In development.</b> All three apps are designed and handed over, and the team is building them now. No launch
                numbers yet, so I'm not quoting any.
              </p>
              <h4 className="cs-sub">What it taught me</h4>
              <ul className="cs-list">
                <li>
                  <b>Draw the bad days first.</b> Eleven versions of one dashboard did more for the layout than the happy path did. If
                  it holds up empty, slow and offline, it holds up.
                </li>
                <li>
                  <b>Make the AI easy to overrule.</b> The breakdown, the gaps and the weights matter more than the score. People
                  trust a suggestion they're allowed to argue with.
                </li>
                <li>
                  <b>Remove the middle step.</b> The best scheduling screen is the one the recruiter never opens, because the
                  candidate booked themselves.
                </li>
              </ul>
            </>
          ),
        },
      ],
    },
  ],
};
