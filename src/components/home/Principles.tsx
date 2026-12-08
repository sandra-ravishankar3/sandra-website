"use client";

import { useRef, useState } from "react";
import Moon from "../Moon";
import { useScrollProgress } from "../useScrollProgress";
import { principles } from "@/lib/content";

const TICKS = 96;

export default function Principles() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);
  const [ticks, setTicks] = useState(0);

  useScrollProgress(sectionRef, (p) => {
    progressRef.current = p;
    setActive(Math.min(principles.length - 1, Math.floor(p * principles.length)));
    setTicks(Math.round(p * TICKS));
  });

  const item = principles[active];

  return (
    <section ref={sectionRef} className="principles" aria-label="How I work">
      <div className="principles__sticky">
        <div className="principles__intro">
          <p className="principles__title">How I work</p>
          <ul className="principles__list">
            {principles.map((p, i) => (
              <li key={p.word} className={i === active ? "on" : ""}>
                {p.word}
              </li>
            ))}
          </ul>
        </div>

        <div className="principles__visual">
          <div className="moon">
            <Moon progressRef={progressRef} />
            <svg className="moon__ring" viewBox="0 0 100 100" aria-hidden="true">
              {Array.from({ length: TICKS }, (_, i) => {
                const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
                const major = i % 8 === 0;
                const r1 = major ? 46.6 : 47.4;
                const r2 = 49.4;
                return (
                  <line
                    key={i}
                    x1={(50 + Math.cos(a) * r1).toFixed(3)}
                    y1={(50 + Math.sin(a) * r1).toFixed(3)}
                    x2={(50 + Math.cos(a) * r2).toFixed(3)}
                    y2={(50 + Math.sin(a) * r2).toFixed(3)}
                    className={i < ticks ? "on" : ""}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>
          </div>
        </div>

        <div className="principles__detail">
          <p className="principles__count">
            {item.word} {String(active + 1).padStart(2, "0")} / {String(principles.length).padStart(2, "0")}
          </p>
          <p key={`q${active}`} className="principles__quote swap">
            {item.quote}
          </p>
          <p key={`d${active}`} className="principles__desc swap">
            {item.desc}
          </p>
        </div>
      </div>
    </section>
  );
}
