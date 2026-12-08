"use client";

import { useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "./useTheme";
import { site } from "@/lib/content";

// liquid-glass-react reads navigator during render, so it only runs in the browser.
const LiquidGlass = dynamic(() => import("liquid-glass-react"), { ssr: false });

const links = [
  { href: "/experience", label: "Experience" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z" />
    </svg>
  );
}

/** Finds the tone (light or dark) of whatever sits behind the dock. */
function useToneBehindDock(theme: string) {
  const [tone, setTone] = useState<"light" | "dark">("dark");
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = window.innerHeight - 46;
      const stack = document.elementsFromPoint(window.innerWidth / 2, y);
      const behind = stack.find((el) => !el.closest(".dock-anchor") && !el.closest(".dock-fallback"));
      const toned = behind?.closest<HTMLElement>("[data-tone]");
      const raw = toned?.dataset.tone;
      const next: "light" | "dark" = raw === "light" || raw === "dark" ? raw : theme === "light" ? "light" : "dark";
      setTone((prev) => (prev === next ? prev : next));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const timer = window.setInterval(schedule, 600);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [theme]);
  return tone;
}

export default function Dock() {
  const pathname = usePathname();
  const [theme, setTheme] = useTheme();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const tone = useToneBehindDock(theme);

  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");
  const lightBehind = open ? theme === "light" : tone === "light";

  const nav: ReactNode = (
    <nav className="dock" aria-label="Main">
      <Link href="/" className="dock__name">
        {site.name}
      </Link>
      <span className="dock__links">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="dock__link" aria-current={pathname === l.href ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
      </span>
      <button
        type="button"
        className="dock__icon"
        onClick={toggleTheme}
        aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
      >
        {theme === "light" ? <MoonIcon /> : <SunIcon />}
      </button>
      <button type="button" className="dock__menu-btn" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? "Close" : "Menu"}
      </button>
    </nav>
  );

  return (
    <>
      <div className={`menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <Link href="/">Home</Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
        <div className="menu__foot">
          <a href={`mailto:${site.email}`}>Email</a>
          <a href={site.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </div>
      </div>

      {mounted ? (
        <div className="dock-anchor" data-tone={lightBehind ? "light" : "dark"}>
          <LiquidGlass
            className="dock-glass"
            displacementScale={40}
            blurAmount={0.45}
            saturation={150}
            aberrationIntensity={1.4}
            elasticity={0.12}
            cornerRadius={999}
            padding="0px"
            overLight={lightBehind}
            style={{ position: "fixed", top: "calc(100% - 46px)", left: "50%" }}
          >
            <div className="dock-glass" data-tone={lightBehind ? "light" : "dark"}>
              {nav}
            </div>
          </LiquidGlass>
        </div>
      ) : (
        <div className="dock-fallback">
          <div className="dock-glass">{nav}</div>
        </div>
      )}
    </>
  );
}
