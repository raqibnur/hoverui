import { ChaseBorderCard } from "./chase-border-card";

/** The middle of every bulb: 14 across and 8 down, 24 apart. */
const bulbs = Array.from({ length: 15 * 9 }, (_, i) => [i % 15, Math.floor(i / 15)])
  .filter(([x, y]) => x === 0 || x === 14 || y === 0 || y === 8)
  .map(([x, y]) => [14 + x * 24, 14 + y * 24]);

const hole = ([x, y]: number[]) => `M${x - 6} ${y}a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z`;

/**
 * A cinema sign. The light still runs round the edge of the card, and a plate with holes in it
 * lies on top, so what shows is bulbs coming on one after another.
 */
export default function Preview() {
  return (
    <ChaseBorderCard
      chaseColor="#fff0a3"
      ringWidth={28}
      className="aspect-[364/220] w-full max-w-[364px] rounded-[3px] bg-[#7a160e] font-sans"
    >
      <svg viewBox="0 0 364 220" aria-hidden className="absolute inset-0 size-full">
        <path d={`M0 0H364V220H0Z${bulbs.map(hole).join("")}`} fill="#d8321f" fillRule="evenodd" />
        <path d="M28 28H336V192H28Z" fill="#fff6e0" />
        <path d="M28 109.5H336" stroke="#d9c9a4" strokeWidth="2" />
      </svg>
      <a
        href="#chase-border-card"
        className="absolute inset-x-[7.7%] inset-y-[12.7%] flex [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] select-none flex-col items-center justify-evenly text-center text-[52px] font-black uppercase leading-none tracking-[-0.02em] text-[#1c1410] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-[#b3240f] sm:text-[70px]"
      >
        <span>Late</span> <span>Show</span>
      </a>
    </ChaseBorderCard>
  );
}
