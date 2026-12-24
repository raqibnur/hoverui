import { HingeCard } from "./hinge-card";

/**
 * An invitation. The cover has everything needed to decide, and each side of the inside has one
 * thing worth finding: when the doors open on the left, when they shut on the right.
 */
function Time({ label, time, right }: { label: string; time: string; right?: boolean }) {
  return (
    <span className={`flex w-[62px] flex-col justify-between ${right ? "text-right" : ""}`}>
      <span className="font-mono text-[10px] uppercase leading-none tracking-widest">{label}</span>
      <span className="font-display text-[26px] font-medium leading-[0.9] tracking-[-0.04em] tabular-nums">
        {time.split(":")[0]}
        <br />
        {time.split(":")[1]}
      </span>
    </span>
  );
}

export default function Preview() {
  return (
    <HingeCard
      as="a"
      href="#hinge-card"
      className="h-[220px] w-full max-w-[290px] rounded-xl text-[var(--ink)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]"
      coverClassName="border border-[var(--rule)] bg-[var(--surface)] p-5"
      insideClassName="bg-[var(--brand)] p-3.5 text-[var(--on-brand)]"
      inside={
        <span className="flex h-full justify-between">
          <Time label="Open" time="19:00" />
          <Time label="Shut" time="23:30" right />
        </span>
      }
    >
      <span className="flex h-full flex-col justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
          You are invited
        </span>
        <span className="font-display text-[34px] font-medium leading-[0.98] tracking-[-0.04em]">
          Supper on
          <br />
          the roof
        </span>
        <span className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
          <span>Sat 14 June</span>
          <span>Bring a coat</span>
        </span>
      </span>
    </HingeCard>
  );
}
