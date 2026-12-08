"use client";

import { useEffect, useState } from "react";
import ShapeWaves from "../bits/ShapeWaves";
import LetterGlitch from "../bits/LetterGlitch";
import { useTheme } from "../useTheme";
import FootRow from "../FootRow";

export default function HomeFooter() {
  const [theme] = useTheme();
  const [failed, setFailed] = useState(false);
  const light = theme === "light";
  const [font, setFont] = useState("system-ui, sans-serif");
  useEffect(() => setFont(getComputedStyle(document.body).fontFamily), []);

  return (
    <footer className="foot">
      <div className="foot__waves">
        {failed ? (
          <LetterGlitch lightMode={light} centerFade={0.6} />
        ) : (
          <ShapeWaves
            text="Sandra"
            fontFamily={font}
            fontWeight={500}
            textSize={0.6}
            shapes="mixed"
            cellSize={10}
            dotSize={0.75}
            color={light ? "#8a8781" : "#7a7a7a"}
            hoverColor={light ? "#151515" : "#ffffff"}
            backgroundColor={light ? "#f2f0eb" : "#0a0a0a"}
            speed={1}
            scale={1}
            contrast={1}
            brightness={0.4}
            fade={0.25}
            interactive
            splashRadius={40}
            splashStrength={0.4}
            glow={light ? 0 : 0.35}
            intro
            introDuration={1.6}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <FootRow />
    </footer>
  );
}
