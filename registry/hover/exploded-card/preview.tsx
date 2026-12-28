import { ExplodedCard } from "./exploded-card";

/** Everything is drawn on a card of 317 by 200. */
const art = { viewBox: "0 0 317 200", preserveAspectRatio: "none", className: "absolute inset-0 size-full font-sans", fill: "none" } as const;

/** Brushed metal: short strokes along the card, each of its own length, in a light and a dark. */
const strokes = (seed: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const any = (n: number) => Math.abs(Math.sin((i + 1) * 12.9898 + n * 78.233 + seed) * 43758.5453) % 1;
    const from = Math.round(any(1) * 300 - 60);
    return `M${from} ${Math.round(any(2) * 1000) / 5}h${Math.round(60 + any(3) * 220)}`;
  }).join("");

const grain = (
  <svg {...art}>
    <path d={strokes(1, 150)} stroke="#fff" strokeOpacity="0.55" strokeWidth="0.7" />
    <path d={strokes(7, 130)} stroke="#5d6072" strokeOpacity="0.2" strokeWidth="0.6" />
  </svg>
);

/** The top and the bottom edge of the wave, as the points of two curves. */
const crest = [0, 160, 66, 188, 112, 136, 160, 110, 206, 86, 246, 50, 317, 54];
const trough = [0, 184, 70, 206, 128, 178, 178, 150, 228, 122, 264, 106, 317, 118];
const curve = (points: number[]) => `M${points.slice(0, 2)}C${points.slice(2, 8)} ${points.slice(8)}`;
/** Fine lines that run along it, from one edge to the other. */
const threads = Array.from({ length: 8 }, (_, i) =>
  curve(crest.map((from, at) => Math.round((from + ((trough[at] - from) * (i + 0.5)) / 8) * 10) / 10)),
).join("");
const pair = (at: number) => trough.slice(at, at + 2);

const colour = (
  <svg {...art}>
    <defs>
      <linearGradient id="exploded-wave" x1="0" y1="0" x2="317" y2="0" gradientUnits="userSpaceOnUse">
        <stop stopColor="#5ce7ff" stopOpacity="0.5" />
        <stop offset="0.36" stopColor="#38c6ff" />
        <stop offset="0.62" stopColor="#5d6bff" />
        <stop offset="0.82" stopColor="#a25cff" />
        <stop offset="1" stopColor="#ff7cc4" />
      </linearGradient>
    </defs>
    <path d={`${curve(crest)}L${pair(12)}C${pair(10)} ${pair(8)} ${pair(6)} ${pair(4)} ${pair(2)} ${pair(0)}Z`} fill="url(#exploded-wave)" fillOpacity="0.78" />
    <path d={threads} stroke="#fff" strokeOpacity="0.45" strokeWidth="0.8" />
  </svg>
);

const engraving = (
  <svg {...art}>
    <g fill="#33353f">
      <text x="20" y="33" className="text-[13px] font-semibold tracking-[0.2em]">HALDEN</text>
      <text x="20" y="178" className="text-[11px] font-medium tracking-[0.12em]">MARA LIND</text>
      <text x="20" y="143" className="font-mono text-[18px] font-medium tracking-[0.06em]">1234 5678 9000 0042</text>
      <text x="297" y="178" textAnchor="end" className="text-[11px] font-medium tracking-[0.08em]">04/31</text>
      {/* The bank's mark: a sun over a ridge. */}
      <path d="M272 34 281 22l5.5 7 3-3.5L297 34Z" />
      <circle cx="289" cy="19" r="3.2" />
    </g>
    <g stroke="#8a6a1e" strokeWidth="0.9">
      <rect x="20" y="82" width="34" height="26" rx="5" fill="#e6c878" />
      <path d="M20 91h11v8H20M54 91H43v8h11M31 82v26M43 82v26" />
    </g>
    <path d="M64 90c2.5 3 2.5 7 0 10M69 87c4 5 4 11 0 16M74 84c5.5 7 5.5 15 0 22" stroke="#33353f" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** A clear sheet with a fine rim. */
const glass = "border border-[#3c4060]/15";

/** What a bank's metal card is made of. Shut, the five layers are the card. */
export default function Preview() {
  return (
    <ExplodedCard
      as="a"
      href="#exploded-card"
      aria-label="The metal card: engraving, gloss, colour, grain and core"
      className="aspect-[440/300] w-full max-w-[440px] rounded-[24px] bg-[linear-gradient(160deg,#fbfbfd,#eceef3)] font-sans font-medium text-[#33353f] focus-visible:ring-[3px] focus-visible:ring-[#4d5bff] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
      layerClassName="rounded-[2.8cqw]"
      layers={[
        { label: "Engraving", face: engraving, className: `${glass} bg-white/10` },
        {
          label: "Gloss",
          className:
            `${glass} shadow-[inset_0_0_7px_rgb(255_255_255/0.8)] bg-[linear-gradient(112deg,rgb(255_255_255/0.1)_30%,rgb(255_255_255/0.65)_46%,rgb(255_255_255/0.2)_54%,rgb(255_255_255/0.08)_70%)]`,
        },
        { label: "Colour", face: colour, className: `${glass} bg-white/10` },
        { label: "Grain", face: grain, className: "bg-[#c9ccd6]/35" },
        {
          label: "Core",
          edge: "#9093a0",
          className: "bg-[linear-gradient(100deg,#c3c5cf,#e9eaf0_22%,#c9cbd5_42%,#f3f4f8_62%,#c0c2cd_82%,#d9dbe3)]",
        },
      ]}
    />
  );
}
