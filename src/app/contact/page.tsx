import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import ContactForm from "@/components/ContactForm";
import ContactPit from "@/components/ContactPit";
import ContactLoop from "@/components/ContactLoop";
import GlitchFooter from "@/components/GlitchFooter";
import { site } from "@/lib/content";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main className="page page--contact">
      <ContactPit />

      <section className="contact" aria-label="Send a message">
        <div>
          <Reveal as="h2">Write to me.</Reveal>
          <Reveal as="p" className="contact__lead" delay={0.1}>
            Tell me what you are working on and how I can help.
          </Reveal>
          <Reveal className="contact__links" delay={0.15}>
            <a href={`mailto:${site.email}`}>
              <span>Email</span>
              <span>{site.email}</span>
            </a>
            <a href={site.linkedin} target="_blank" rel="noreferrer">
              <span>LinkedIn</span>
              <span>sandra-ravishankar ↗</span>
            </a>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </section>

      <ContactLoop />

      <div style={{ height: "clamp(60px, 8vw, 120px)" }} />
      <GlitchFooter hidePyrovue />
    </main>
  );
}
