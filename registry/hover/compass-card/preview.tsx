import { CompassCard } from "./compass-card";

export default function Preview() {
  return (
    <CompassCard
      as="a"
      href="#compass-card"
      activeColor="var(--charge)"
      needleClassName="text-[var(--mid)]"
      columns={12}
      rows={9}
      className="flex w-full sm:aspect-[4/3] max-w-[340px] flex-col justify-end rounded-xl pt-32 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
    >
      <span className="flex items-end justify-between gap-4 border-t border-[var(--rule)] bg-[var(--surface)] p-4 sm:p-5">
        <span>
          <span className="block font-display text-[19px] font-medium sm:text-[22px] leading-none tracking-[-0.03em]">
            Learn to navigate
          </span>
          <span className="mt-2 block text-[13px] leading-snug text-[var(--mid)]">
            Two days on Lake Halden, no phones
          </span>
        </span>
        <span className="shrink-0 font-mono text-[11px] text-[var(--mid)]">14 May</span>
      </span>
    </CompassCard>
  );
}
