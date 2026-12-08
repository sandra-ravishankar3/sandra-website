import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import Logo from "@/components/Logo";
import AboutPhoto from "@/components/AboutPhoto";
import GlitchFooter from "@/components/GlitchFooter";
import { certification, coursework, honors, languages, skills } from "@/lib/content";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <main className="page">
      <section className="page-head about-intro">
        <div>
          <Reveal as="h1">Hi, I&apos;m Sandra.</Reveal>
          <Reveal as="p" delay={0.1}>
            I&apos;m a computer science student at Duke, concentrating in AI and machine learning. I like problems where
            the data is messy and the answer has to be right.
          </Reveal>
          <Reveal as="p" delay={0.15}>
            I grew up in Mountain View. Outside of class I&apos;m in the Duke Outing Club, so most of the photos on this
            site are the kind of places I would rather be.
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <AboutPhoto />
        </Reveal>
      </section>

      <section className="section" aria-label="Education">
        <h2 className="section__title">Education</h2>
        <dl className="facts">
          <div className="fact">
            <dt>
              <Logo name="duke" height={30} />
            </dt>
            <dd>
              B.S. Computer Science, AI and ML concentration
              <br />
              Duke University, 2023 to 2027
            </dd>
          </div>
          <div className="fact">
            <dt>GPA</dt>
            <dd>3.95 / 4.00</dd>
          </div>
          <div className="fact">
            <dt>Coursework</dt>
            <dd className="chips">
              {coursework.map((c) => (
                <span key={c} className="chip">
                  {c}
                </span>
              ))}
            </dd>
          </div>
          <div className="fact">
            <dt>Groups</dt>
            <dd>DTech Scholars, Women in Technology, Duke Outing Club</dd>
          </div>
          <div className="fact">
            <dt>High school</dt>
            <dd>Mountain View High School, 2019 to 2023</dd>
          </div>
          <div className="fact">
            <dt>Languages</dt>
            <dd>{languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(", ")}</dd>
          </div>
        </dl>
      </section>

      <section className="section" aria-label="Skills">
        <h2 className="section__title">Skills</h2>
        <dl className="skills">
          {skills.map((s) => (
            <div key={s.group} style={{ display: "contents" }}>
              <dt>{s.group}</dt>
              <dd className="chips">
                {s.items.map((it) => (
                  <span key={it} className="chip">
                    {it}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="section" aria-label="Honors and certification">
        <h2 className="section__title">Honors and certification</h2>
        <div className="cards-2">
          <Reveal className="tile">
            <div className="tile__top">
              <span>{certification.when}</span>
              <Logo name="aws" height={30} />
            </div>
            <h3>{certification.title}</h3>
            <p>
              {certification.issuer}. Credential ID {certification.id}
            </p>
          </Reveal>
          {honors.map((h, i) => (
            <Reveal key={h.title} className="tile" delay={(i + 1) * 0.06}>
              <div className="tile__top">
                <span>{h.when}</span>
              </div>
              <h3>{h.title}</h3>
              {h.note && <p>{h.note}</p>}
            </Reveal>
          ))}
        </div>
      </section>

      <div style={{ height: "clamp(80px, 12vw, 160px)" }} />
      <GlitchFooter />
    </main>
  );
}
