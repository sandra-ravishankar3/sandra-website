"use client";

import { useEffect, useState } from "react";

export type Theme = "dark" | "light";

const read = (): Theme =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "light" ? "light" : "dark";

/** Current site theme, kept in sync with the data-theme attribute on <html>. */
export function useTheme(): [Theme, (next: Theme) => void] {
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    setThemeState(read());
    const observer = new MutationObserver(() => setThemeState(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const setTheme = (next: Theme) => {
    document.documentElement.dataset.theme = next;
    try {
      sessionStorage.setItem("theme", next);
    } catch {}
  };

  return [theme, setTheme];
}
