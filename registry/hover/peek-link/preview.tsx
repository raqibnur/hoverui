"use client";

import { PeekLink } from "./peek-link";

/**
 * A project index from a portfolio, the page this effect is most often wanted on. Three rows
 * rather than one, because sweeping down a list is where the lean and the handover show.
 *
 * The pictures are drawn rather than loaded so the tile fetches nothing. Their colour is
 * literal because they stand in for a consumer's photographs, which are content; the page's
 * achromatic rule covers its chrome (docs/DESIGN.md).
 */
const projects = [
  { name: "Harbour House", year: "2026", sky: "#e8b48a", sun: "#f7e3c4", far: "#a7684f", near: "#54302b" },
  { name: "Salt Flats", year: "2025", sky: "#a9c6cf", sun: "#f3f1e6", far: "#7d9aa0", near: "#2f474f" },
  { name: "Night Garden", year: "2024", sky: "#2c3553", sun: "#e9dfb8", far: "#3f5a55", near: "#16211f" },
];

function Landscape({ sky, sun, far, near }: Omit<(typeof projects)[number], "name" | "year">) {
  return (
    <svg viewBox="0 0 220 165" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="220" height="165" fill={sky} />
      <circle cx="152" cy="62" r="24" fill={sun} />
      <path d="M0 104 C40 76 74 82 108 98 S176 112 220 84 V165 H0Z" fill={far} />
      <path d="M0 138 C52 108 96 122 130 134 S190 142 220 124 V165 H0Z" fill={near} />
    </svg>
  );
}

export default function Preview() {
  return (
    <ul className="w-full max-w-[300px] border-t border-[var(--rule)]">
      {projects.map(({ name, year, ...art }) => (
        <li
          key={name}
          className="flex items-center justify-between border-b border-[var(--rule)]"
        >
          <PeekLink
            href="#peek-link"
            peek={<Landscape {...art} />}
            peekWidth={200}
            peekClassName="rounded-lg shadow-[0_12px_32px_-12px_rgb(0_0_0/0.45)]"
            className="flex-1 rounded-sm py-3 text-base font-medium text-[var(--ink)] focus-visible:text-[var(--charge)]"
          >
            {name}
          </PeekLink>
          <span className="font-mono text-[11px] tabular-nums text-[var(--mid)]">{year}</span>
        </li>
      ))}
    </ul>
  );
}
