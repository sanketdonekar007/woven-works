import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AIPlayground } from "@/components/home/AIPlayground";
import { Rise } from "@/components/home/shared";
import { V2Footer, V2Nav } from "@/components/v2/V2Chrome";
import "@/styles/home-v2.css";

/* v2 playground: AI experiments for now; motion tests and prototypes can join later. */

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
