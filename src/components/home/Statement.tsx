"use client";

import { useRef } from "react";
import { useScrollProgress } from "../useScrollProgress";
import Logo from "../Logo";
import { statement } from "@/lib/content";

const words = statement.split(" ");
const logos = ["visa", "duke", "aws", "microsoft", "nobias"] as const;

export default function Statement() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useScrollProgress(sectionRef, (p) => {
    const spans = textRef.current?.children;
    if (!spans) return;
    const lit = Math.round(Math.min(1, Math.max(0, (p - 0.08) / 0.72)) * spans.length);
    for (let i = 0; i < spans.length; i++) spans[i].classList.toggle("on", i < lit);
  });

  const group = (key: string) => (
    <div className="marquee__group" key={key} aria-hidden={key !== "a"}>
      {logos.map((name) => (
        <span className="marquee__item" key={name}>
          <Logo name={name} height={name === "duke" ? 34 : name === "aws" ? 32 : name === "microsoft" ? 26 : 28} />
        </span>
      ))}
    </div>
  );

  return (
    <section ref={sectionRef} className="statement" id="statement">
      <div className="statement__sticky">
        <p ref={textRef} className="statement__text" aria-label={statement}>
          {words.map((w, i) => (
            <span key={i} className="w" aria-hidden="true">
              {w}{" "}
            </span>
          ))}
        </p>
        <div className="marquee">
          <div className="marquee__track">
            {group("a")}
            {group("b")}
          </div>
        </div>
      </div>
    </section>
  );
}
