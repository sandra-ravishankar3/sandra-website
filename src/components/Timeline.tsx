"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { nature, timeline } from "@/lib/content";

const years = Array.from(new Set(timeline.map((t) => t.year)));

export default function Timeline() {
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>(".tl__item") ?? []);
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let current = 0;
      items.forEach((el, i) => {
        if (el.getBoundingClientRect().top < line) current = i;
      });
      setActive(current);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  const activeYear = timeline[active]?.year;

  return (
    <div className="tl">
      <ul className="tl__years" aria-hidden="true">
        {years.map((y) => (
          <li key={y} className={y === activeYear ? "on" : ""}>
            {y}
          </li>
        ))}
      </ul>
      <div ref={listRef} className="tl__items">
        {timeline.map((t, i) => (
          <article key={t.title + t.when} className={`tl__item ${i <= active ? "on" : ""}`}>
            <div>
              <div className="tl__org">
                {t.logo && <Logo name={t.logo as "visa" | "duke" | "nobias"} height={t.logo === "duke" ? 26 : 22} />}
                <span>{t.org}</span>
              </div>
              <h3 className="tl__title">{t.title}</h3>
              <p className="tl__when">
                {t.when}, {t.place}
              </p>
              <ul className="tl__points">
                {t.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="tl__img">
              <img src={nature(t.image)} alt="" loading="lazy" />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
