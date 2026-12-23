"use client";

import { SiblingRecede } from "./sibling-recede";

/**
 * A studio's services, set large. Five items, because the ranking by distance needs a middle
 * and two sides to show itself: point at the third and the list bends away in both directions.
 */
const services = ["Identity", "Packaging", "Wayfinding", "Editorial", "Exhibitions"];

export default function Preview() {
  return (
    <SiblingRecede className="w-full max-w-[320px]">
      {services.map((label, i) => (
        <li key={label}>
          <a
            href="#sibling-recede"
            className={[
              "flex items-baseline justify-between rounded-md px-2 py-1.5 text-[var(--ink)]",
              "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]",
            ].join(" ")}
          >
            <span className="font-display text-2xl font-medium tracking-[-0.03em]">{label}</span>
            <span className="font-mono text-[11px] tabular-nums">0{i + 1}</span>
          </a>
        </li>
      ))}
    </SiblingRecede>
  );
}
