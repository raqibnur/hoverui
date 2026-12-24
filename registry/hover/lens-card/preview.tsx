"use client";

import { LensCard } from "./lens-card";

/**
 * An elevation and the finished building. One component draws both from the same geometry,
 * because register is the whole claim: every line in the drawing has to land on the edge it
 * became. The finished colours are literal, standing in for a photograph; the drawing uses
 * the page's tokens, so it follows the light and dark stage.
 */
function House({ built }: { built?: boolean }) {
  const paint = (fill: string) =>
    built
      ? { fill }
      : { fill: "var(--surface)", stroke: "var(--mid)", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };
  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      className="block size-full"
      style={{ background: built ? "#22304a" : "var(--surface)" }}
      aria-hidden
    >
      <circle cx="322" cy="50" r="17" {...paint("#f3e6bd")} />
      <path d="M0 196 C50 150 96 158 140 178 L140 206 H0Z" {...paint("#2c4a4a")} />
      <path d="M300 206 V168 C330 148 368 150 400 166 V206Z" {...paint("#2c4a4a")} />
      <rect x="92" y="128" width="216" height="78" {...paint("#c9683f")} />
      <rect x="150" y="70" width="140" height="58" {...paint("#e9dcc3")} />
      <path d="M140 70 H302 V62 H140Z" {...paint("#3a2621")} />
      <path d="M82 128 H318 V120 H82Z" {...paint("#3a2621")} />
      <rect x="166" y="84" width="46" height="32" {...paint("#ffd27a")} />
      <rect x="226" y="84" width="46" height="32" {...paint("#ffd27a")} />
      <rect x="108" y="144" width="86" height="46" {...paint("#ffd27a")} />
      <path d="M137 144 V190 M165 144 V190" fill="none" stroke={built ? "#3a2621" : "var(--mid)"} strokeWidth={built ? 3 : 1} />
      <rect x="216" y="144" width="30" height="62" {...paint("#3a2621")} />
      <rect x="264" y="144" width="28" height="28" {...paint("#ffd27a")} />
      <rect x="0" y="206" width="400" height="44" {...paint("#18222f")} />
    </svg>
  );
}

export default function Preview(settings: { radius?: number }) {
  return (
    <figure className="w-full max-w-[400px]">
      <LensCard
        {...settings}
        as="a"
        href="#lens-card"
        aria-label="Hill House: the elevation drawing, with the finished house under the lens"
        under={<House built />}
        className="aspect-[8/5] rounded-xl border border-[var(--rule)] focus-visible:ring-[var(--charge)]"
      >
        <House />
      </LensCard>
      <figcaption className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        <span>Hill House</span>
        <span>Drawn 2024, built 2026</span>
      </figcaption>
    </figure>
  );
}
