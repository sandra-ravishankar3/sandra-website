"use client";

import { useEffect, useRef, useState } from "react";
import GridDistortion from "../bits/GridDistortion";
import { useScrollProgress } from "../useScrollProgress";
import { manifesto, nature, thumb } from "@/lib/content";

const IMAGE = "ridge-above-clouds";

export default function Zoom() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);
  const [near, setNear] = useState(false);

  // Only mount the WebGL image when the section is close, to keep the page light.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), {
      rootMargin: "100% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useScrollProgress(sectionRef, (p) => {
    const sticky = stickyRef.current;
    const dot = dotRef.current;
    const layer = layerRef.current;
    if (!sticky || !dot || !layer) return;
    const box = sticky.getBoundingClientRect();
    const d = dot.getBoundingClientRect();
    const cx = d.left + d.width / 2 - box.left;
    const cy = d.top + d.height / 2 - box.top;
    const far = Math.hypot(Math.max(cx, box.width - cx), Math.max(cy, box.height - cy));
    const t = Math.min(1, Math.max(0, (p - 0.04) / 0.4));
    const eased = t * t * (3 - 2 * t);
    const r = d.width / 2 + (far - d.width / 2) * eased;
    layer.style.setProperty("--cx", `${cx}px`);
    layer.style.setProperty("--cy", `${cy}px`);
    layer.style.setProperty("--r", `${t <= 0 ? 0 : r}px`);
    const lines = Math.max(0, Math.min(manifesto.length, Math.floor(((p - 0.48) / 0.45) * manifesto.length) + 1));
    setLit(p < 0.48 ? 0 : lines);
    sectionRef.current?.setAttribute("data-tone", t > 0.6 ? "dark" : "auto");
  });

  return (
    <section ref={sectionRef} className="zoom" aria-label="Manifesto">
      <div ref={stickyRef} className="zoom__sticky">
        <h2 className="zoom__title">
          Zoom in with
          <span ref={dotRef} className="zoom__dot">
            <img src={thumb(IMAGE)} alt="" />
          </span>
          Sandra
        </h2>
        <div ref={layerRef} className="zoom__layer" data-tone="dark">
          {near && <GridDistortion imageSrc={nature(IMAGE)} grid={18} radius={0.16} strength={0.14} idle={0.2} mode="hover" />}
          <div className="zoom__shade" />
          <div className="zoom__lines">
            {manifesto.map((line, i) => (
              <p key={line} className={i < lit ? "on" : ""}>
                {line}
              </p>
            ))}
          </div>
          <span className="zoom__hint">Move your cursor over the photo</span>
        </div>
      </div>
    </section>
  );
}
