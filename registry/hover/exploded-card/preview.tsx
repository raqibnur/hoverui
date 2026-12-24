import { ExplodedCard } from "./exploded-card";

/** A pocket radio. Shut, it is a product shot. Open, it is the reason to buy one: four parts. */
const holes = Array.from({ length: 25 }, (_, i) => [22 + (i % 5) * 11, 22 + Math.floor(i / 5) * 11]);

const shell = (
  <svg viewBox="0 0 120 120" className="size-full">
    {holes.map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#14150f" />
    ))}
    <circle cx="93" cy="31" r="14" fill="#14150f" />
    <path d="M93 20v10" stroke="#d8432b" strokeWidth="3.5" strokeLinecap="round" />
    <rect x="16" y="86" width="88" height="18" rx="4" fill="#f4f5f2" />
    <path d="M24 91v6m9-6v4m9-4v4m9-4v6m9-6v4m9-4v4m9-4v6m9-6v4m9-4v4" stroke="#14150f" strokeWidth="1.5" />
    <path d="M68 87v16" stroke="#d8432b" strokeWidth="2.5" />
  </svg>
);
const speaker = (
  <svg viewBox="0 0 120 120" className="size-full">
    <circle cx="60" cy="60" r="48" fill="#2a2b24" />
    <circle cx="60" cy="60" r="39" fill="#4a4b43" />
    <circle cx="60" cy="60" r="28" fill="#2a2b24" />
    <circle cx="60" cy="60" r="13" fill="#d9d5ca" />
    {[[12, 12], [108, 12], [12, 108], [108, 108]].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#8f8b7f" />
    ))}
  </svg>
);
const board = (
  <svg viewBox="0 0 120 120" className="size-full">
    <path d="M14 30h26l12 12M14 44h18l14 14M106 34H86L74 46M106 88H84L70 74M50 106V84l8-10M30 106V90l18-18" fill="none" stroke="#9fd3b4" strokeWidth="2.5" />
    <rect x="44" y="42" width="32" height="32" rx="2" fill="#14150f" />
    <rect x="14" y="60" width="16" height="20" rx="2" fill="#e8c46a" />
    <rect x="88" y="54" width="18" height="12" rx="2" fill="#d9d5ca" />
    <circle cx="96" cy="16" r="6" fill="#e8c46a" />
  </svg>
);
const battery = (
  <svg viewBox="0 0 120 120" className="size-full">
    <rect x="14" y="20" width="92" height="34" rx="6" fill="#2e2be8" />
    <rect x="14" y="66" width="92" height="34" rx="6" fill="#2e2be8" />
    <path d="M84 20h16a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H84ZM14 72a6 6 0 0 1 6-6h16v34H20a6 6 0 0 1-6-6Z" fill="#f4f5f2" />
  </svg>
);

export default function Preview() {
  return (
    <ExplodedCard
      as="a"
      href="#exploded-card"
      className="w-full max-w-[290px] rounded-xl border border-[var(--rule)] bg-[var(--surface)] px-5 pb-4 pt-3 text-[var(--ink)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]"
      size={116}
      thickness={9}
      lift={36}
      lineClassName="border-[var(--mid)]"
      layers={[
        { face: shell, className: "rounded-[10px] bg-[#f0b93a]", edge: "#b5841a" },
        { face: speaker, className: "rounded-[10px] bg-[#d9d5ca]", edge: "#a39e90" },
        { face: board, className: "rounded-[10px] bg-[#1f6b4a]", edge: "#134631" },
        { face: battery, className: "rounded-[10px] bg-[#8b929c]", edge: "#5d636c" },
      ]}
    >
      <span className="mt-2 flex items-baseline justify-between gap-3">
        <span className="font-display text-[19px] font-medium tracking-[-0.03em]">Pocket radio</span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
          Four parts
        </span>
      </span>
    </ExplodedCard>
  );
}
