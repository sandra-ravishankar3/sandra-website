"use client";

import { useRef } from "react";
import Link from "next/link";
import { useScrollProgress } from "../useScrollProgress";
import { thumb } from "@/lib/content";

const tiles = [
  { img: "aspen-grove", top: "12%", left: "14%", w: 13, r: 1.3, dx: -520, dy: -300 },
  { img: "glacier-lagoon", top: "8%", left: "62%", w: 11, r: 0.85, dx: 420, dy: -380 },
  { img: "black-sand-beach-aerial", top: "38%", left: "80%", w: 12, r: 1.2, dx: 560, dy: 0 },
  { img: "moonlit-forest-trail", top: "70%", left: "66%", w: 13, r: 1.35, dx: 420, dy: 380 },
  { img: "clifftop-path", top: "66%", left: "16%", w: 11, r: 0.9, dx: -460, dy: 360 },
  { img: "storm-peaks", top: "36%", left: "4%", w: 11, r: 1.1, dx: -600, dy: 20 },
];

export default function Cta() {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, (p) => {
    const t = Math.min(1, p / 0.7);
    ref.current?.style.setProperty("--p", (1 - Math.pow(1 - t, 3)).toFixed(4));
  });

  return (
    <section ref={ref} className="cta">
      <div className="cta__sticky">
        {tiles.map((t) => (
          <div
            key={t.img}
            className="cta__img"
            style={
              {
                top: t.top,
                left: t.left,
                width: `${t.w}vw`,
                height: `${t.w / t.r}vw`,
                "--dx": t.dx,
                "--dy": t.dy,
              } as React.CSSProperties
            }
          >
            <img src={thumb(t.img)} alt="" loading="lazy" />
          </div>
        ))}
        <div className="cta__content">
          <h2 className="cta__title">Building something with AI? Let&apos;s talk.</h2>
          <Link href="/contact" className="pill">
            Get in touch <span className="arrow">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
