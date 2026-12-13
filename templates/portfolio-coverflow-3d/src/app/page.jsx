import { PROJECTS } from "@/lib/projects";
import Deck from "@/components/Deck";
import ShaderBg from "@/components/ShaderBg";
import HeroIndex from "@/components/HeroIndex";
import { Mail } from "@/components/Icons";

const EMAIL = "hello@example.com"; // change me

export default function Home() {
  return (
    <>
      <ShaderBg />
      <header className="top">
        <a href="#" className="mark" aria-label="North Room Studio, top of page">North Room</a>
        <nav>
          <a href="#work">Work</a>
          <a className="pill pill-sm" href={`mailto:${EMAIL}`}>Email</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <p className="hero-role">Design and build studio, since 2024</p>
          <h1 className="hero-name">North<br />Room</h1>
          <div className="hero-side">
            <p className="hero-line">
              We design and build websites, apps and 3D scenes for small teams. Here are our {PROJECTS.length} most recent projects.
            </p>
            <div className="hero-cta">
              <a className="pill pill-accent" href="#work">See the work</a>
              <a className="pill pill-ghost" href={`mailto:${EMAIL}`}><Mail /> Email us</a>
            </div>
          </div>
          <HeroIndex projects={PROJECTS} />
        </section>

        <section className="work" id="work">
          <div className="sec-head">
            <h2>Selected work.</h2>
            <p>Drag the cards, click a side card or use the arrow keys.</p>
          </div>
          <Deck projects={PROJECTS} />
        </section>
      </main>

      <footer className="end">
        <h2>Got something<br />to build?</h2>
        <a className="pill pill-accent pill-lg" href={`mailto:${EMAIL}`}><Mail /> {EMAIL}</a>
        <p>© {new Date().getFullYear()} North Room Studio</p>
      </footer>
    </>
  );
}
