import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Crosshair, Download, FlaskConical, GraduationCap, Map as MapIcon, PenTool, Play, Rocket, Search, X } from "lucide-react";
import { Rise } from "@/components/home/shared";
import { V2Contact, V2Footer, V2Nav, LINKEDIN, RESUME } from "@/components/v2/V2Chrome";
import { bio, education, experience, photos, skills, story, tools } from "@/data/about";
import "@/styles/home-v2.css";

/* v2 about: intro with a video, experience and tool stack, process,
   life outside work, then the shared contact block. */

const INTRO_VIDEO = { src: "/videos/vstate/order-process.mp4", title: "A quick look at how I work" };

const process = [
  { verb: "Dig in", note: "Users, data and the domain rules nobody wrote down.", Icon: Search },
  { verb: "Map", note: "Journeys and service blueprints, before any screen.", Icon: MapIcon },
  { verb: "Focus", note: "Pick the one problem worth solving first.", Icon: Crosshair },
  { verb: "Design", note: "Flows, UI and the design system behind them.", Icon: PenTool },
  { verb: "Test", note: "Usability sessions with real users.", Icon: FlaskConical },
  { verb: "Ship", note: "Handoff with developers, then measure the impact.", Icon: Rocket },
];

/* Metrics inside experience bullets are set in the accent colour. */
const METRIC = /(\d+ min to \d+ min|\d+–\d+%|\d+%)/;
const withMetrics = (text: string) => text.split(METRIC).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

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
        <section className="hv2-about hv2-ab-intro" aria-labelledby="hv2-ab-title">
          <div className="hv2-wrap hv2-about__inner">
            <div className="hv2-portrait-wrap">
              <button type="button" className="hv2-portrait" onClick={() => setVideoOpen(true)} aria-label={`Play video: ${INTRO_VIDEO.title}`}>
                <img src="/lovable-uploads/sanket-portrait.jpg" alt="" />
                <span className="hv2-play-icon" aria-hidden>
                  <Play size={26} fill="currentColor" />
                </span>
              </button>
              <span className="hv2-ab-caption">{INTRO_VIDEO.title}</span>
            </div>
            <Rise className="hv2-about__copy">
              <p className="hv2-ab-name">
                <b>Sanket Donekar</b>
                <span>Senior UX Designer · Pune</span>
              </p>
              <h1 id="hv2-ab-title" className="hv2-h2">
                You've seen the work. Here's the designer behind it.
              </h1>
              <p className="hv2-lede">{bio}</p>
              <div className="hv2-actions">
                <a href={RESUME} target="_blank" rel="noopener noreferrer" className="hv2-btn">
                  Download resume <Download size={18} />
                </a>
                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="hv2-btn hv2-btn--light">
                  LinkedIn <ArrowUpRight size={18} />
                </a>
              </div>
            </Rise>
          </div>
          <VideoDialog open={videoOpen} onClose={() => setVideoOpen(false)} />
        </section>

        {/* Story */}
        <section className="hv2-ab-story" aria-label="My story">
          <div className="hv2-wrap">
            <Rise className="hv2-ab-story__inner">
              <p>{story[0]}</p>
              <p className="hv2-ab-story__punch">{story[1]}</p>
            </Rise>
          </div>
        </section>

        {/* Experience */}
        <section className="hv2-ab-sec" aria-labelledby="hv2-ab-exp">
          <div className="hv2-wrap">
            <Rise className="hv2-ab-head">
              <h2 id="hv2-ab-exp" className="hv2-h2">Where I've worked so far.</h2>
              <p className="hv2-lede">Five years across B2B SaaS, compliance, supply chain, health and e-commerce products.</p>
            </Rise>

            <Rise className="hv2-ab-stack">
              <h3>My current tool stack</h3>
              <ul>
                {tools.map((t) => (
                  <li key={t.name} title={`${t.name} · ${t.category}`}>
                    <img src={t.img} alt="" loading="lazy" width={22} height={22} />
                    <span>{t.name}</span>
                  </li>
                ))}
              </ul>
            </Rise>

            <ol className="hv2-ab-jobs">
              {experience.map((job) => (
                <li key={job.company}>
                  <Rise className="hv2-ab-job">
                    <div className="hv2-ab-job__meta">
                      <h3>{job.company}</h3>
                      <p>{job.role}</p>
                      <p className="hv2-ab-job__date">{job.date}</p>
                    </div>
                    <ul>
                      {job.bullets.map((b) => (
                        <li key={b}>{withMetrics(b)}</li>
                      ))}
                    </ul>
                  </Rise>
                </li>
              ))}
            </ol>

            <div className="hv2-ab-split">
              <Rise className="hv2-ab-edu">
                <h3>Education</h3>
                <ul>
                  {education.map((e) => (
                    <li key={e.degree}>
                      <GraduationCap size={20} aria-hidden />
                      <span>
                        <b>{e.degree}</b>
                        {e.institution} · {e.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </Rise>
              <Rise className="hv2-ab-skills">
                <h3>Skills</h3>
                <ul className="hv2-chips">
                  {skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </Rise>
            </div>
          </div>
        </section>

        {/* Process */}
        <section className="hv2-ab-sec hv2-ab-process" aria-labelledby="hv2-ab-proc">
          <div className="hv2-wrap">
            <Rise className="hv2-ab-head">
              <h2 id="hv2-ab-proc" className="hv2-h2">How I work, in six steps.</h2>
              <p className="hv2-lede">The same loop on most projects. Test often sends me back to Map.</p>
            </Rise>
            <ol className="hv2-ab-steps">
              {process.map(({ verb, note, Icon }, i) => (
                <li key={verb}>
                  <Rise className="hv2-ab-step">
                    <span className="hv2-ab-step__icon" aria-hidden>
                      <Icon size={22} />
                    </span>
                    <span className="hv2-ab-step__num">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{verb}</h3>
                    <p>{note}</p>
                  </Rise>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Outside work */}
        <section className="hv2-ab-life" aria-labelledby="hv2-ab-life">
          <div className="hv2-wrap">
            <Rise className="hv2-ab-head">
              <h2 id="hv2-ab-life" className="hv2-h2">Away from the screen: cricket and the stage.</h2>
            </Rise>
          </div>
          <div className="hv2-ab-strip">
            <div className="hv2-ab-strip__track">
              {[0, 1, 2].map((copy) =>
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
      <V2Footer />
    </div>
  );
};

export default AboutV2;
