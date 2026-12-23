"use client";

import { DockSwell } from "./dock-swell";

/**
 * A strip of client marks, the row every landing page has and nobody looks at. Drawn here so
 * the tile fetches nothing and names no real company. Seven, so there is a far end to give
 * way while the near one swells.
 */
const marks: [string, React.ReactNode][] = [
  ["Halden", <path key="a" d="M4 20V4h5v6h6V4h5v16h-5v-6H9v6Z" />],
  ["Orbital", <path key="b" fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" />],
  ["Peak & Co", <path key="c" d="m12 3 10 18h-6l-4-7.5L8 21H2Z" />],
  ["Quarter", <path key="d" d="M3 3h8v8H3Zm10 10h8v8h-8ZM13 3a8 8 0 0 1 8 8h-8ZM3 13h8v8a8 8 0 0 1-8-8Z" />],
  ["Lumen", <path key="e" d="M10 2h4v6l4.2-4.2 2.8 2.8L16.8 11H22v4h-6v7h-4v-7H2v-4h5.2L3 6.6l2.8-2.8L10 8Z" />],
  ["Stave", <path key="f" d="M3 4h18v4H3Zm0 6h12v4H3Zm0 6h18v4H3Z" />],
  ["Tidewater", <path key="g" d="M2 12a5 5 0 0 1 10 0 5 5 0 0 0 10 0v8H2Z" />],
];

export default function Preview() {
  return (
    <DockSwell as="ul" className="flex items-center gap-1 sm:gap-2">
      {marks.map(([name, mark], i) => (
        // Seven marks do not fit a phone, or a tile once the gallery goes to two columns, so
        // the last two step aside until there is room.
        <li key={name} className={i > 4 ? "hidden sm:block md:hidden lg:block" : undefined}>
          <a
            href="#dock-swell"
            aria-label={name}
            className={[
              "grid size-11 place-items-center rounded-lg text-[var(--ink)] sm:size-14",
              "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]",
            ].join(" ")}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-7 sm:size-8" aria-hidden>
              {mark}
            </svg>
          </a>
        </li>
      ))}
    </DockSwell>
  );
}
