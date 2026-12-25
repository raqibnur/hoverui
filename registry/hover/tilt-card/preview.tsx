import { TiltCard } from "./tilt-card";

/** One row of holes on every side: a stamp's edge. The sides have to be multiples of 15px. */
const perforated = [
  "radial-gradient(5px, transparent 96%, #000) -7.5px -7.5px / 15px 15px",
  "linear-gradient(#000 0 0) center / calc(100% - 15px) calc(100% - 15px) no-repeat",
].join(",");

/** Forty-four pixels by forty-eight, one path to a colour. Yours would be an `<img>`. */
const toucan = [
  ["#ff7a3d", "M0 0h44M0 1h44M0 2h2M3 2h3M7 2h3M11 2h3M15 2h3M19 2h3M23 2h3M27 2h3M31 2h3M35 2h3M39 2h3M43 2h1M0 3h44M1 4h1M3 4h1M5 4h1M7 4h1M9 4h1M11 4h1M13 4h1M15 4h1M17 4h1M19 4h1M21 4h1M23 4h1M33 4h1M35 4h1M37 4h1M39 4h1M41 4h1M43 4h1M0 5h1M2 5h3M6 5h3M10 5h3M14 5h3M18 5h3M34 5h3M38 5h3M42 5h2M1 6h1M3 6h1M5 6h1M7 6h1M9 6h1M11 6h1M13 6h1M15 6h1M37 6h1M39 6h1M41 6h1M43 6h1M0 7h1M2 7h1M4 7h1M6 7h1M8 7h1M10 7h1M12 7h1M38 7h1M40 7h1M42 7h1M3 8h1M7 8h1M11 8h1M39 8h1M43 8h1M0 9h1M2 9h1M4 9h1M6 9h1M8 9h1M10 9h1M40 9h1M42 9h1M0 11h1M2 11h1M4 11h1M6 11h1M8 11h1M10 11h1M40 11h1M42 11h1"],
  ["#fff3b8", "M24 4h8M22 5h12M21 6h7M32 6h4M23 7h2M35 7h2M37 8h1M38 9h1M26 18h11M26 19h12M26 20h13M26 21h14M26 22h14M25 23h14M25 24h14M24 25h14M24 26h13M24 27h12M24 28h10M24 29h8"],
  ["#171334", "M16 6h5M14 7h9M13 8h6M21 8h4M12 9h6M22 9h3M12 10h5M19 10h2M23 10h2M11 11h6M19 11h2M23 11h2M11 12h7M23 12h2M11 13h7M24 13h1M40 13h1M11 14h6M24 14h1M39 14h2M11 15h6M24 15h1M39 15h2M11 16h5M24 16h1M38 16h4M10 17h6M24 17h1M38 17h4M9 18h7M38 18h4M9 19h7M38 19h4M8 20h3M14 20h2M39 20h2M8 21h2M15 21h1M8 22h1M7 23h2M16 23h1M7 24h2M16 24h1M7 25h1M7 26h1M7 27h1M17 27h1M23 27h1M7 28h1M17 28h7M7 29h1M17 29h7M7 30h1M17 30h7M7 31h1M17 31h7M7 32h1M17 32h7M17 33h6M8 34h1M16 34h7M8 35h1M16 35h7M7 36h2M16 36h6M7 37h3M15 37h7M7 38h4M14 38h1M17 38h2M7 39h8M17 39h2M7 40h8M17 40h2M6 41h6M13 41h2M17 41h1M6 42h6M6 43h5M6 44h5M5 45h6M5 46h6M5 47h5"],
  ["#ffb52e", "M28 6h4M25 7h10M25 8h12M25 9h13M25 10h2M34 10h5M38 11h2"],
  ["#3fb6e8", "M19 8h2M18 9h4M17 10h2M21 10h2M17 11h2M21 11h2M18 12h4M19 13h2M15 38h2M19 38h2M15 39h2M19 39h2M15 40h2M19 40h2M15 41h2M19 41h2M15 42h2"],
  ["#ff6a1f", "M27 10h7M25 11h13M25 12h16M25 13h15M25 14h5M31 14h8M34 15h5M36 16h2M36 17h2M37 18h1"],
  ["#fffaf0", "M22 12h1M18 13h1M21 13h3M17 14h7M17 15h7M16 16h8M16 17h8M16 18h8M25 18h1M16 19h10M16 20h10M16 21h10M16 22h2M23 22h3M24 23h1M24 24h1"],
  ["#c9331c", "M30 14h1M25 15h9M25 16h11M25 17h11M24 18h1"],
  ["#ffc152", "M0 16h1M2 16h1M4 16h1M6 16h1M8 16h1M10 16h1M42 16h1M0 18h1M2 18h1M4 18h1M6 18h1M8 18h1M42 18h1M3 19h1M7 19h1M43 19h1M0 20h1M2 20h1M4 20h1M6 20h1M42 20h1M1 21h1M3 21h1M5 21h1M7 21h1M41 21h1M43 21h1M0 22h1M2 22h3M6 22h2M40 22h1M42 22h2M1 23h1M3 23h1M5 23h1M39 23h1M41 23h1M43 23h1M0 24h7M39 24h5M0 25h2M3 25h3M39 25h3M43 25h1M0 26h5M37 26h7M0 27h4M36 27h8M1 28h1M34 28h2M37 28h3M41 28h2M0 29h1M32 29h8M25 30h1M27 30h1M29 30h1M31 30h1M33 30h1M35 30h1M24 31h12M25 32h1M27 32h1M29 32h1M31 32h1M33 32h1M24 33h1M26 33h1M28 33h1M30 33h1M32 33h1M34 33h1M23 34h1M25 34h1M27 34h1M29 34h1M31 34h1M33 34h1M24 35h1M26 35h1M28 35h1M30 35h1M32 35h1M4 37h1M6 37h1M22 37h1M24 37h1M26 37h1M28 37h1M30 37h1M32 37h1M0 39h1M4 39h1"],
  ["#2d2a66", "M11 20h3M10 21h5M9 22h7M9 23h7M9 24h7M8 25h9M8 26h9M8 27h9M8 28h9M8 29h9M8 30h9M8 31h9M8 32h9M8 33h9M9 34h7M9 35h7M9 36h7M10 37h5M11 38h3"],
  ["#e23a3a", "M18 22h5M17 23h7M17 24h7M17 25h7M17 26h7M18 27h5"],
  ["#12705a", "M5 26h2M4 27h3M2 28h5M43 28h1M1 29h5M40 29h4M0 30h4M37 30h7M0 31h3M36 31h7M0 32h1M6 32h1M35 32h5M6 33h2M35 33h3M5 34h3M34 34h3M4 35h4M34 35h4M1 36h6M34 36h4M0 37h3M33 37h5M5 39h2M3 40h2M11 44h2M0 45h5M11 45h1M0 46h5M0 47h5"],
  ["#ffe07a", "M0 28h1M36 28h1M40 28h1M24 30h1M26 30h1M28 30h1M30 30h1M32 30h1M34 30h1M36 30h1M24 32h1M26 32h1M28 32h1M30 32h1M32 32h1M34 32h1M23 33h1M25 33h1M27 33h1M29 33h1M31 33h1M33 33h1M24 34h1M26 34h1M28 34h1M30 34h1M32 34h1M23 35h1M25 35h1M27 35h1M29 35h1M31 35h1M33 35h1M22 36h12M3 37h1M5 37h1M23 37h1M25 37h1M27 37h1M29 37h1M31 37h1M0 38h7M21 38h6M1 39h3M0 40h3M39 41h5M28 42h16M17 43h27M13 44h31M12 45h32M11 46h33M10 47h34"],
  ["#2ba67a", "M6 29h1M4 30h3M3 31h4M43 31h1M1 32h5M40 32h4M0 33h6M38 33h6M0 34h5M37 34h7M0 35h4M38 35h6M0 36h1M38 36h6"],
  ["#a3503a", "M38 37h6M27 38h14M21 39h9M5 40h2M0 41h6"],
  ["#6b2f2a", "M41 38h3M30 39h14M21 40h23M12 41h1M18 41h1M21 41h18M0 42h6M12 42h3M17 42h11M0 43h6M11 43h6M0 44h6"],
];

export default function Preview(settings: { maxTilt?: number; perspective?: number }) {
  return (
    <TiltCard
      {...settings}
      sheenLight="#a78bff"
      sheenShade="#160a3a"
      className="h-[285px] w-[225px] bg-[#4a2c8f] font-sans text-white"
      style={{ mask: perforated, WebkitMask: perforated }}
    >
      <a
        href="#tilt-card"
        className="m-[14px] flex h-[257px] select-none flex-col p-2.5 [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
      >
        <svg viewBox="0 0 44 48" aria-hidden shapeRendering="crispEdges" className="block w-full" style={{ background: "#ff9d45" }}>
          <g transform="translate(0 .5)">
            {toucan.map(([colour, pixels]) => (
              <path key={colour} d={pixels} stroke={colour} />
            ))}
          </g>
        </svg>
        <span className="mt-auto flex items-baseline justify-between leading-none">
          <span className="text-[20px] font-medium tracking-[-0.03em]">Toucan</span>
          <span className="text-[30px] font-semibold tracking-[-0.05em] tabular-nums">70</span>
        </span>
      </a>
    </TiltCard>
  );
}
