import type { Metadata } from "next";
import Timeline from "@/components/Timeline";
import Reveal from "@/components/Reveal";
import GlitchFooter from "@/components/GlitchFooter";
import { nature, projects, stats } from "@/lib/content";

export const metadata: Metadata = { title: "Experience" };

export default function ExperiencePage() {
  return (
    <main className="page">
      <header className="page-head">
        <Reveal as="h1">Work, research and teaching.</Reveal>
        <Reveal as="p" delay={0.1}>
          Three years of building with data and models, at Visa, in a Duke research group and in the classroom.
        </Reveal>
      </header>

      <section className="section" aria-label="Timeline">
        <Timeline />
      </section>

      <section className="section" aria-label="Numbers">
        <h2 className="section__title">By the numbers</h2>
        <div className="stats">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" aria-label="Projects">
        <h2 className="section__title">Projects</h2>
        <div className="projects">
          {projects.map((p, i) => (
            <Reveal key={p.name} className="project" delay={i * 0.08}>
              <div className="project__img">
                <img src={nature(p.image)} alt="" loading="lazy" />
              </div>
              <div className="project__body">
                <div className="project__name">
                  <span>{p.name}</span>
                  {p.href && (
                    <a href={p.href} target="_blank" rel="noreferrer">
                      Visit ↗
                    </a>
                  )}
                </div>
                <p className="project__stack">{p.stack}</p>
                <ul>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <div style={{ height: "clamp(80px, 12vw, 160px)" }} />
      <GlitchFooter />
    </main>
  );
}
