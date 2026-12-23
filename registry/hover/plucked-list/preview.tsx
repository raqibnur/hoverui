"use client";

import { PluckedList } from "./plucked-list";

/** A quartet's programme: four players, and the five strings that rule them off. */
const players = [
  { part: "Violin I", name: "Ines Calder" },
  { part: "Violin II", name: "Tomas Reyes" },
  { part: "Viola", name: "Mina Okafor" },
  { part: "Cello", name: "Jonas Lind" },
];

export default function Preview() {
  return (
    <PluckedList aria-label="Players" className="w-full max-w-[400px] text-sm text-[var(--ink)]">
      {players.map(({ part, name }) => (
        <a
          key={part}
          href="#plucked-list"
          className={[
            "flex items-baseline justify-between rounded-sm px-1 py-5",
            "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--charge)]",
          ].join(" ")}
        >
          <span className="font-medium">{name}</span>
          <span className="font-mono text-xs text-[var(--mid)]">{part}</span>
        </a>
      ))}
    </PluckedList>
  );
}
