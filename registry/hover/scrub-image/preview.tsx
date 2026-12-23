"use client";

import { ScrubImage } from "./scrub-image";

/**
 * A day over a lighthouse, eighteen frames from five in the morning to ten at night. The sun
 * crosses the way the hand does, so the subject explains the control. The colours are
 * literal, standing in for photographs.
 */
const FRAMES = 18;

/** Sky top, sky at the horizon, sea, land. */
const DAY: [number, string[]][] = [
  [0, ["#3b4a6b", "#f0a98a", "#5a6a86", "#2b3346"]],
  [0.2, ["#7fb2d9", "#f5e3c8", "#5f93b0", "#3f5a4c"]],
  [0.5, ["#4f9bd8", "#cfe6ee", "#3f86ad", "#4a6b4a"]],
  [0.72, ["#5a5a94", "#f2955e", "#6a6788", "#3a3a48"]],
  [0.86, ["#232b52", "#7a5a80", "#2c3358", "#1d2236"]],
  [1, ["#0d1230", "#1f2a50", "#141b3a", "#0d1122"]],
];

const mix = (a: string, b: string, t: number) =>
  `rgb(${[1, 3, 5]
    .map((i) => {
      const from = parseInt(a.slice(i, i + 2), 16);
      return Math.round(from + (parseInt(b.slice(i, i + 2), 16) - from) * t);
    })
    .join(",")})`;

function Frame({ t }: { t: number }) {
  const next = Math.max(1, DAY.findIndex(([at]) => at >= t));
  const [from, a] = DAY[next - 1];
  const [to, b] = DAY[next];
  const [top, low, sea, land] = a.map((colour, i) => mix(colour, b[i], (t - from) / (to - from)));
  // Up at the first frame, down at three quarters of the way through.
  const sun = t / 0.75;
  const night = Math.max(0, (t - 0.74) / 0.26);
  const minutes = Math.round(300 + t * 1020);
  const clock = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      style={{ background: `linear-gradient(${top}, ${low} 70%)` }}
    >
      <g fill="#fff" opacity={night.toFixed(2)}>
        {[[60, 40], [112, 78], [150, 28], [204, 60], [246, 34], [338, 46], [372, 90], [30, 98]].map(
          ([x, y]) => (
            <circle key={x} cx={x} cy={y} r="1.3" />
          ),
        )}
      </g>
      <circle
        cx={(24 + 352 * sun).toFixed(1)}
        cy={(172 - 130 * Math.sin(Math.PI * sun)).toFixed(1)}
        r="15"
        fill={mix("#ffb27a", "#fff3cf", Math.max(0, Math.sin(Math.PI * Math.min(1, sun))))}
      />
      <rect y="172" width="400" height="78" fill={sea} />
      <path d="M296 128 L-10 88 V150Z" fill="#ffe9a8" opacity={(night * 0.4).toFixed(2)} />
      <path d="M214 250 C232 196 262 184 300 184 C346 184 372 196 400 190 V250Z" fill={land} />
      <path d="M288 186 L292 136 H312 L316 186Z" fill={mix("#f4efe6", "#5b6284", night)} />
      <path d="M290.4 166 L291.6 151 H312.4 L313.6 166Z" fill={mix("#c4523a", "#4a2c40", night)} />
      <rect x="293" y="122" width="18" height="14" fill={night > 0 ? "#ffe9a8" : "#33405a"} />
      <path d="M290 122 H314 L302 112Z" fill={mix("#c4523a", "#4a2c40", night)} />
      <text x="20" y="232" fill="#fff" fontSize="13" className="font-mono tabular-nums">
        {clock}
      </text>
    </svg>
  );
}

export default function Preview() {
  return (
    <figure className="w-full max-w-[400px]">
      <ScrubImage
        as="a"
        href="#scrub-image"
        rest={4}
        aria-label="Time-lapse of a lighthouse, from dawn to night"
        className="aspect-[8/5] rounded-xl focus-visible:ring-[var(--charge)]"
      >
        {Array.from({ length: FRAMES }, (_, i) => (
          <Frame key={i} t={i / (FRAMES - 1)} />
        ))}
      </ScrubImage>
      <figcaption className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        <span>North Head</span>
        <span>One day, 18 frames</span>
      </figcaption>
    </figure>
  );
}
