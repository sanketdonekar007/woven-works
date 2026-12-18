import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AIPlayground } from "@/components/home/AIPlayground";
import { Rise } from "@/components/home/shared";
import { V2Footer, V2Nav } from "@/components/v2/V2Chrome";
import { projects } from "@/data/home";
import "@/styles/home-v2.css";

/* v2 playground: short briefs (side projects) and AI experiments. */

const sideProjects = projects.filter((p) => !p.featured);

const PlaygroundV2 = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="hv2">
      <V2Nav />

      <main>
        <header className="hv2-page-head hv2-wrap">
          <Rise>
            <span className="hv2-eyebrow">
              <i className="hv2-tick" aria-hidden />
              Playground
            </span>
            <h1 className="hv2-page-title">Things I build to learn.</h1>
            <p className="hv2-lede">
              Experiments with Claude Code and other AI tools: prototypes, motion and ideas I build to explore what these
              tools can do. Hover a card to play it.
            </p>
          </Rise>
        </header>

        <section className="hv2-lab" aria-label="AI experiments">
          <div className="hv2-lab__head">
            <h2>AI experiments</h2>
            <p>Prototypes, motion and ideas built with AI tools.</p>
          </div>
          <AIPlayground />
        </section>

        <section className="hv2-wrap hv2-side-head" aria-labelledby="hv2-side-title">
          <Rise>
            <h2 id="hv2-side-title" className="hv2-h2">Short briefs, real constraints.</h2>
            <p className="hv2-lede">Concept sprints and assignments on retention, voice and learning habits, outside client work.</p>
          </Rise>
          <div className="hv2-side">
            {sideProjects.map((p) => (
              <Link key={p.slug} to={`/projects/${p.slug}`} className="hv2-side__card">
                <div className="hv2-side__media">
                  <img src={p.image} alt={p.alt} loading="lazy" />
                </div>
                <h3>{p.title}</h3>
                <p>{p.category}</p>
              </Link>
            ))}
          </div>
        </section>

        <div className="hv2-wrap hv2-page-back">
          <Link to="/v2#work" className="hv2-btn hv2-btn--light hv2-btn--sm">
            <ArrowLeft size={16} /> Back to the work
          </Link>
        </div>
      </main>

      <V2Footer />
    </div>
  );
};

export default PlaygroundV2;
