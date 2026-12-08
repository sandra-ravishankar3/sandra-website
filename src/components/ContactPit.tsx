"use client";

import { useEffect, useRef, useState } from "react";
import Ballpit from "./bits/Ballpit";
import { useTheme } from "./useTheme";
import { site } from "@/lib/content";

export default function ContactPit() {
  const [theme] = useTheme();
  const [copied, setCopied] = useState(false);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), {
      rootMargin: "50% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const colors = theme === "light" ? ["#151515", "#f94e2a", "#ffffff", "#1432ff"] : ["#f2f0eb", "#f94e2a", "#1432ff", "#2a2a2a"];

  return (
    <div ref={ref} className="pit">
      <div>{near && <Ballpit key={theme} count={90} colors={colors} gravity={0} drift={0.4} followCursor grab clickEffect="burst" material="satin" minSize={0.5} maxSize={0.9} />}</div>
      <div className="pit__card">
        <h1 className="pit__title">Say hey.</h1>
        <p>Open to internships, research and anything built on AI.</p>
        <a className="pit__email" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        <div className="pit__actions">
          <button type="button" className="pill" onClick={copy}>
            {copied ? "Copied" : "Copy email"}
          </button>
          <a className="pill pill--ghost" href={site.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <span className="arrow">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
