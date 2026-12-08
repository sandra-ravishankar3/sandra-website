"use client";

import GridDistortion from "./bits/GridDistortion";
import { nature } from "@/lib/content";

export default function AboutPhoto() {
  return (
    <div className="about-photo">
      <GridDistortion imageSrc={nature("turquoise-alpine-lake")} grid={16} radius={0.18} strength={0.15} idle={0.25} />
    </div>
  );
}
