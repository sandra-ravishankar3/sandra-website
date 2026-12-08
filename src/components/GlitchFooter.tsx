"use client";

import LetterGlitch from "./bits/LetterGlitch";
import { useTheme } from "./useTheme";
import FootRow from "./FootRow";
import { site } from "@/lib/content";

export default function GlitchFooter({ hidePyrovue = false }: { hidePyrovue?: boolean }) {
  const [theme] = useTheme();
  return (
    <footer className="foot foot--glitch">
      <LetterGlitch key={theme} lightMode={theme === "light"} baseOpacity={0.14} glitchAmount={0.4} flow={0.5} edgeFade={0.08} />
      <p className="foot__big">{site.name}</p>
      <FootRow hidePyrovue={hidePyrovue} />
    </footer>
  );
}
