import { ElectricBorderCard } from "./electric-border-card";

/** The plan a pricing page wants noticed. The light in two of its corners comes up with the current. */
export default function Preview() {
  return (
    <ElectricBorderCard
      color="#7d9dff"
      className="flex h-[322px] w-full max-w-[272px] flex-col items-center rounded-[26px] bg-[#15151d] bg-[radial-gradient(95%_70%_at_50%_22%,#1b2154,transparent)] px-6 pb-6 pt-6 text-center font-sans text-white"
    >
      <span
        aria-hidden
        className="absolute inset-0 -z-20 rounded-[inherit] bg-[radial-gradient(34%_30%_at_0%_0%,#4a66ff,#2f4cf099_40%,transparent),radial-gradient(22%_36%_at_0%_26%,#2f8f9499,transparent),radial-gradient(40%_34%_at_100%_100%,#4a66ff,#2f4cf099_40%,transparent)] opacity-80 [transition:opacity_420ms_ease] group-data-[hui-live]/electric:opacity-100 group-has-[:focus-visible]/electric:opacity-100 group-data-[hui-live]/electric:[transition-duration:260ms] group-has-[:focus-visible]/electric:[transition-duration:260ms]"
      />
      <h3 className="text-[19px] font-medium leading-none">Studio</h3>
      <p className="my-auto">
        {/* Each figure is lit by itself, like cast metal. */}
        <span className="sr-only">$24 </span>
        <span aria-hidden className="flex items-start justify-center pr-4 font-semibold leading-[0.86] text-transparent *:bg-clip-text">
          <span className="mt-1 bg-[linear-gradient(160deg,#fff_30%,#8d8fa6)] pr-1 text-[36px] leading-none">$</span>
          <span className="bg-[linear-gradient(200deg,#fff_38%,#9496ad_66%,#f4f4f9_88%)] text-[108px]">2</span>
          <span className="-ml-1 bg-[linear-gradient(112deg,#fff_34%,#8d8fa6_82%)] text-[108px]">4</span>
        </span>
        <span className="mt-4 block text-[15px] leading-none text-[#c9cde4]">per month</span>
      </p>
      <a
        href="#electric-border-card"
        className="flex h-[54px] w-full select-none items-center justify-center gap-2 rounded-[14px] bg-[linear-gradient(#dfe1ea,#fff_26%)] text-[17px] font-medium leading-none text-[#1b1c28] shadow-[0_0_0_1.5px_#3b5bff,0_12px_26px_-8px_#3b5bff] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Get started
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
          <path d="M4 12h16M14 6l6 6-6 6" />
        </svg>
      </a>
    </ElectricBorderCard>
  );
}
