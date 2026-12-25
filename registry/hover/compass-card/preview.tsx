import { CompassCard } from "./compass-card";

/** The needles make the point of the heading: move, and all of them face you. */
export default function Preview() {
  return (
    <CompassCard
      as="a"
      href="#compass-card"
      columns={14}
      rows={9}
      bearing={-40}
      activeColor="#f0421f"
      needleClassName="text-[#6d5bd0]"
      className="flex h-[300px] w-full max-w-[440px] select-none flex-col justify-end rounded-[24px] bg-[#ddd6ff] font-sans text-[#1d1440] focus-visible:ring-[#5b46c9] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
    >
      <span className="block bg-[linear-gradient(to_top,#ddd6ff_78%,transparent)] px-5 pb-5 pt-12 sm:px-7 sm:pb-6">
        <span className="block text-[25px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[30px]">
          Get everyone facing the same way
        </span>
        <span className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 text-[16px] leading-snug">
          <span>Shared goals for growing teams.</span>
          <span className="font-semibold underline decoration-2 underline-offset-4">See how</span>
        </span>
      </span>
    </CompassCard>
  );
}
