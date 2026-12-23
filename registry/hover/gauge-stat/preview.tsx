import { GaugeStat } from "./gauge-stat";

/** The figure is always printed. The needle is the part worth hovering for. */
export default function Preview() {
  return (
    <a
      href="#gauge-stat"
      className="block rounded-2xl p-3 text-[var(--ink)] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]"
    >
      <GaugeStat value={84} needleClassName="text-[var(--charge)]" className="w-[200px]">
        <span className="font-display text-[34px] font-semibold leading-none tracking-tight">84%</span>
        <span className="mt-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
          Seats filled
        </span>
      </GaugeStat>
    </a>
  );
}
