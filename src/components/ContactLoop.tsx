"use client";

import CurvedLoop from "./bits/CurvedLoop";

export default function ContactLoop() {
  return (
    <div className="loop" aria-hidden="true">
      <CurvedLoop
        marqueeText="Be ✦ Creative ✦ With ✦ Sandra ✦ Ravishankar ✦"
        speed={1.4}
        curveAmount={220}
        fontSize={96}
        fontWeight={500}
        interactive
      />
    </div>
  );
}
