"use client";

import { useEffect, useRef, useState } from "react";
import TechText from "../bits/TechText";
import { useScrollProgress } from "../useScrollProgress";
import { heroImages, site, thumb } from "@/lib/content";

// Slots around the name. Sizes in vw so the layout scales; dx/dy is how far each flies out on scroll.
const slots = [
  { top: "7%", left: "9%", w: 13, ratio: 1.25, dx: -260, dy: -220 },
  { top: "5%", left: "43%", w: 11, ratio: 0.8, dx: 0, dy: -320 },
  { top: "9%", left: "75%", w: 14, ratio: 1.3, dx: 260, dy: -220 },
  { top: "25%", left: "3%", w: 9.5, ratio: 0.85, dx: -380, dy: -40 },
  { top: "60%", left: "86%", w: 10.5, ratio: 1.1, dx: 380, dy: 60 },
  { top: "71%", left: "13%", w: 12.5, ratio: 1.35, dx: -280, dy: 240 },
  { top: "73%", left: "68%", w: 13.5, ratio: 1.2, dx: 280, dy: 240 },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [images, setImages] = useState(() => slots.map((_, i) => heroImages[i]));
  const [swapping, setSwapping] = useState(-1);
  const nextRef = useRef(slots.length);

  useScrollProgress(sectionRef, (p) => {
    const el = sectionRef.current;
    if (!el) return;
    const a = Math.min(1, p / 0.55);
    const b = Math.min(1, Math.max(0, (p - 0.45) / 0.35));
    el.style.setProperty("--p", a.toFixed(4));
    el.style.setProperty("--q", b.toFixed(4));
  });

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 1700);
    return () => window.clearTimeout(t);
  }, []);

  // Every few seconds one photo fades out and a new one fades in.
  useEffect(() => {
    if (!ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let slot = 0;
    const id = window.setInterval(() => {
      slot = (slot + 3) % slots.length;
      const which = slot;
      setSwapping(which);
      window.setTimeout(() => {
        setImages((prev) => {
          const next = [...prev];
          let candidate = heroImages[nextRef.current % heroImages.length];
          nextRef.current += 1;
          while (next.includes(candidate)) {
            candidate = heroImages[nextRef.current % heroImages.length];
            nextRef.current += 1;
          }
          next[which] = candidate;
          return next;
        });
        window.setTimeout(() => setSwapping(-1), 60);
      }, 800);
    }, 3200);
    return () => window.clearInterval(id);
  }, [ready]);

  return (
    <section ref={sectionRef} className={`hero ${ready ? "is-ready" : ""}`}>
      <div className="hero__sticky">
        {slots.map((s, i) => (
          <div
            key={i}
            className="hero__img"
            style={
              {
                top: s.top,
                left: `min(${s.left}, calc(96% - ${s.w}vw * var(--hs, 1)))`,
                width: `calc(${s.w}vw * var(--hs, 1))`,
                height: `calc(${(s.w / s.ratio).toFixed(3)}vw * var(--hs, 1))`,
                "--dx": s.dx,
                "--dy": s.dy,
                transitionDelay: ready ? "0s" : `${i * 0.08}s`,
              } as React.CSSProperties
            }
          >
            <img src={thumb(images[i])} alt="" className={swapping === i ? "is-swapping" : ""} loading="eager" />
          </div>
        ))}

        <h1 className="sr-only">{site.name}</h1>
        <div className="hero__name">
          <TechText
            text={site.name}
            fontWeight={400}
            fontSize={150}
            letterSpacing={-0.045}
            reveal="letter"
            dashLength={4}
            dashGap={2}
            specks={15}
            intro="metrics"
            introDuration={2}
            speed={0.7}
            clickKick
            guides={false}
          />
        </div>
        <p className="hero__line">{site.role}</p>
        <span className="hero__hint">Scroll</span>
      </div>
    </section>
  );
}
