"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { cards, nature } from "@/lib/content";

export default function Stack() {
  const ref = useRef<HTMLElement>(null);

  // Each card shrinks and dims a little as the next one slides over it.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(".card"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      items.forEach((card, i) => {
        const next = items[i + 1];
        let covered = 0;
        if (next) {
          const top = next.getBoundingClientRect().top;
          covered = Math.min(1, Math.max(0, 1 - top / vh));
        }
        const rect = card.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, 1 - rect.top / vh));
        card.style.setProperty("--c", covered.toFixed(4));
        card.style.setProperty("--e", enter.toFixed(4));
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section ref={ref} className="stack" aria-label="Work">
      {cards.map((c) => (
        <article key={c.num} className={`card card--${c.theme}`} data-tone={c.theme === "cream" ? "light" : "dark"}>
          <div className="card__inner">
            <div className="card__left">
              <span className="card__num">{c.num}</span>
              <h2 className="card__title">{c.title}</h2>
              <p className="card__meta">
                {c.org}, {c.when}
              </p>
              <div className="card__media">
                <img src={nature(c.image)} alt="" loading="lazy" />
              </div>
            </div>
            <div className="card__right">
              <p className="card__sub">{c.sub}</p>
              <p className="card__body">{c.body}</p>
              <p className="card__label">What this looked like:</p>
              <ul className="card__list">
                {c.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="card__bar">
                {c.link.external ? (
                  <a className="pill" href={c.link.href} target="_blank" rel="noreferrer">
                    {c.link.label} <span className="arrow">↗</span>
                  </a>
                ) : (
                  <Link className="pill" href={c.link.href}>
                    {c.link.label} <span className="arrow">↗</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
