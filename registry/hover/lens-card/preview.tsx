import { useId } from "react";
import { LensCard } from "./lens-card";

/** The order a square of 16 pixels fills in. A shade of 5 is its first five. */
const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dots = (shade: number) =>
  ORDER.map((n, i) => (n < shade ? `M${(i % 4) * 2} ${Math.floor(i / 4) * 2}h2v2h-2Z` : "")).join("");

/** An outline, its shade in the print, and its colour in the picture. */
type Shape = [d: string, shade: number, colour: string];

/** A balloon, `r` across the shoulder, in five stripes. */
const balloon = (x: number, y: number, r: number, light: string, dark: string): Shape[] => {
  const gore = (k: number) =>
    `M${x - 4 * k} ${y + r * 1.35}C${x - r * 0.5 * k} ${y + r * 0.9} ${x - r * k} ${y + r * 0.6} ${x - r * k} ${y}A${r * k} ${r} 0 0 1 ${x + r * k} ${y}C${x + r * k} ${y + r * 0.6} ${x + r * 0.5 * k} ${y + r * 0.9} ${x + 4 * k} ${y + r * 1.35}Z`;
  return [
    [gore(1), 11, dark],
    [gore(0.66), 4, light],
    [gore(0.28), 11, dark],
    [`M${x - r * 0.14} ${y + r * 1.5}h${r * 0.28}v${r * 0.2}h${-r * 0.28}Z`, 15, "#5b3416"],
  ];
};

const scene: Shape[] = [
  ["M0 0H360V230H0Z", 1, "#ffd9a8"],
  ["M0 108H360V230H0Z", 2, "#ffc08a"],
  ["M0 160C60 132 110 150 170 146S290 124 360 148V230H0Z", 5, "#f0996b"],
  ["M22 206C30 176 36 158 44 140Q48 134 53 141C60 160 66 180 76 206Z", 8, "#d9764f"],
  ["M62 210C70 186 75 172 82 158Q86 153 91 159C98 176 104 190 112 210Z", 10, "#c4603f"],
  ["M292 206C299 184 304 168 311 154Q315 149 320 155C327 172 333 188 342 206Z", 9, "#d9764f"],
  ["M0 200C70 184 130 198 190 196S300 188 360 198V230H0Z", 12, "#9c4632"],
  ...balloon(206, 88, 52, "#fff3dc", "#e2382b"),
  ...balloon(122, 116, 19, "#ffe07a", "#1f8a8a"),
  ...balloon(306, 62, 14, "#ffd23f", "#3a4fc4"),
];

/** Bitten corners, and a notch at each end of the line it tears along. */
const ticket = {
  mask: ["0 0", "100% 0", "0 100%", "100% 100%"]
    .map((at) => `radial-gradient(circle 16px at ${at}, transparent 97%, #000) no-repeat`)
    .concat(["76% 0", "76% 100%"].map((at) => `radial-gradient(circle 7px at ${at}, transparent 94%, #000) no-repeat`))
    .join(","),
  maskComposite: "intersect",
};

/** The print and the picture are the same shapes, so the lens always finds them lined up. */
function Trip({ printed }: { printed?: boolean }) {
  const id = useId();
  return (
    <span className="relative block size-full font-mono text-[#0f3438]" style={ticket}>
      <svg
        viewBox="0 0 360 230"
        preserveAspectRatio="xMidYMid slice"
        className="block size-full bg-[#9fd4cf]"
      >
        {printed &&
          Array.from({ length: 15 }, (_, i) => (
            <pattern key={i} id={`${id}-${i + 1}`} width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M0 0h8v8H0Z" fill="#9fd4cf" />
              <path d={dots(i + 1)} fill="#1d5f66" shapeRendering="crispEdges" />
            </pattern>
          ))}
        {scene.map(([d, shade, colour], i) => (
          <path key={i} d={d} fill={printed ? `url(#${id}-${shade})` : colour} />
        ))}
        <path d="M273.6 14V216" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5" />
      </svg>
      {/* The print leaves its dots out behind the words. */}
      <span className={`absolute left-3 top-3 flex flex-col gap-[3px] p-2 leading-none sm:gap-1.5 ${printed ? "bg-[#9fd4cf]" : ""}`}>
        <span className="text-[15px] tracking-[-0.04em] sm:text-[22px]">Cappadocia</span>
        <span className="text-[12px] tracking-[-0.02em] sm:text-[15px]">12 – 19 May</span>
      </span>
    </span>
  );
}

export default function Preview(settings: { radius?: number }) {
  return (
    <LensCard
      {...settings}
      as="a"
      href="#lens-card"
      aria-label="Trip to Cappadocia, 12 to 19 May"
      under={<Trip />}
      className="aspect-[36/23] w-full max-w-[380px] select-none focus-visible:ring-[#2f8088]"
    >
      <Trip printed />
    </LensCard>
  );
}
