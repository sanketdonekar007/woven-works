import { useEffect, useRef, useState } from "react";
import { Crosshair, Download, FlaskConical, Map as MapIcon, PenTool, Play, X } from "lucide-react";
import { Rise } from "@/components/home/shared";
import { V2Contact, V2Nav, LINKEDIN, RESUME } from "@/components/v2/V2Chrome";
import { experience, photos, tools } from "@/data/about";
import "@/styles/home-v2.css";

/* v2 about, in the reference's structure: polaroid intro, experience with
   tool stack, four process cards, life outside work, then contact. */

const INTRO_VIDEO = { src: "/videos/vstate/order-process.mp4", title: "A quick look at how I work" };

const process = [
  {
    title: ["Dig into", "the domain"],
    text: "Users, data and the rules nobody wrote down. I map journeys and service blueprints before I draw a single screen.",
    Icon: MapIcon,
  },
  {
    title: ["Focus on the", "right problem"],
    text: "Complex products have many problems. I pick the one worth solving first and agree on it with product and engineering.",
    Icon: Crosshair,
  },
  {
    title: ["Design the", "system first"],
    text: "Flows, then UI, on one component set that every screen reuses, so the product stays consistent as it grows.",
    Icon: PenTool,
  },
  {
    title: ["Test, ship,", "then measure"],
    text: "Usability sessions with real users, a clean handoff to developers, and a check that the design moved the number.",
    Icon: FlaskConical,
  },
];

const LinkedInIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  </svg>
);

const VideoDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      videoRef.current?.play().catch(() => {});
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) videoRef.current?.pause();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="hv2-dialog"
      aria-label={INTRO_VIDEO.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="hv2-player">
        <header>
          <h3>{INTRO_VIDEO.title}</h3>
          <button type="button" onClick={onClose} aria-label="Close video">
            <X size={20} />
          </button>
        </header>
        <video ref={videoRef} src={INTRO_VIDEO.src} controls playsInline preload="none" />
      </div>
    </dialog>
  );
};

const AboutV2 = () => {
  const [videoOpen, setVideoOpen] = useState(false);
  useEffect(() => window.scrollTo(0, 0), []);

  return (
    <div className="hv2">
      <V2Nav />

      <main>
        {/* Intro */}
        <section className="hv2-ab-intro" aria-labelledby="hv2-ab-title">
          <div className="hv2-wrap hv2-ab-intro__panel">
            <button type="button" className="hv2-polaroid" onClick={() => setVideoOpen(true)} aria-label={`Play video: ${INTRO_VIDEO.title}`}>
              <span className="hv2-polaroid__shot">
                <img src="/lovable-uploads/sanket-portrait.jpg" alt="" />
                <span className="hv2-polaroid__caption">{INTRO_VIDEO.title}</span>
                <span className="hv2-polaroid__play" aria-hidden>
                  <Play size={20} fill="currentColor" />
                </span>
              </span>
              <span className="hv2-polaroid__name">Sanket Donekar</span>
              <span className="hv2-polaroid__role">Senior UX Designer</span>
            </button>
            <Rise className="hv2-ab-intro__copy">
              <h1 id="hv2-ab-title">
                You've seen the work.
                <br />
                Here's the designer
                <br />
                behind it.
              </h1>
              <p>
                I turn complex, multi-role systems into clear product experiences. Based in Pune, working across product strategy,
                service design, research and engineering.
              </p>
              <div className="hv2-ab-intro__actions">
                <a href={RESUME} target="_blank" rel="noopener noreferrer" className="hv2-btn hv2-btn--sm">
                  Download resume <Download size={16} />
                </a>
                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="hv2-ab-round" aria-label="LinkedIn">
                  <LinkedInIcon />
                </a>
              </div>
            </Rise>
          </div>
          <VideoDialog open={videoOpen} onClose={() => setVideoOpen(false)} />
        </section>

        {/* Experience */}
        <section className="hv2-ab-exp" aria-labelledby="hv2-ab-exp">
          <div className="hv2-wrap hv2-ab-exp__inner">
            <Rise className="hv2-ab-exp__copy">
              <h2 id="hv2-ab-exp">Where I've worked so far</h2>
              <p>
                I started in engineering with an IT degree from MIT Pune, moved into design, and added an MBA in Business Analytics
                to measure whether a design actually works. These are the teams that shaped how I work.
              </p>
              <h3>My current tool stack</h3>
              <ul className="hv2-ab-tools" aria-label="Tools I use">
                {tools.map((t) => (
                  <li key={t.name}>
                    <a href={t.url} target="_blank" rel="noopener noreferrer" aria-label={`${t.name}, ${t.category} (opens in a new tab)`}>
                      <img src={t.img} alt="" loading="lazy" width={22} height={22} />
                      <span className="hv2-ab-tools__tip" aria-hidden>
                        <b>{t.name}</b>
                        {t.category}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </Rise>
            <ol className="hv2-ab-jobs">
              {experience.map((job, i) => (
                <li key={job.company} className={i === 0 ? "is-current" : undefined}>
                  <div>
                    <h3>{job.company}</h3>
                    <p>{job.role}</p>
                  </div>
                  <span className="hv2-ab-jobs__date">{job.date}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Process */}
        <section className="hv2-ab-proc" aria-labelledby="hv2-ab-proc">
          <div className="hv2-wrap">
            <Rise>
              <h2 id="hv2-ab-proc">
                My process, without the flowchart.
                <br />
                Map the whole system first, then make each screen do one job well.
              </h2>
              <h3 className="hv2-ab-proc__label">Steps most projects share</h3>
            </Rise>
            <ol className="hv2-ab-proc__cards">
              {process.map(({ title, text, Icon }) => (
                <li key={title.join(" ")}>
                  <Icon size={34} strokeWidth={1.4} aria-hidden />
                  <h4>
                    {title[0]}
                    <br />
                    {title[1]}
                  </h4>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Outside work */}
        <section className="hv2-ab-life" aria-labelledby="hv2-ab-life">
          <div className="hv2-ab-life__bg" aria-hidden>
            <img src={photos[0].src} alt="" loading="lazy" />
          </div>
          <div className="hv2-wrap">
            <h2 id="hv2-ab-life">Away from the screen, I play cricket, perform on stage, and keep building things for fun.</h2>
          </div>
          <div className="hv2-ab-strip">
            <div className="hv2-ab-strip__track">
              {[0, 1, 2, 3].map((copy) =>
                photos.map((p, i) => (
                  <figure key={`${copy}-${i}`} aria-hidden={copy > 0 || undefined}>
                    <img src={p.src} alt={copy ? "" : p.alt} loading="lazy" draggable={false} />
                  </figure>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      <V2Contact />
    </div>
  );
};

export default AboutV2;
