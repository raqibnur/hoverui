import { ElectricBorderCard } from "./electric-border-card";

/** The one thing a page is selling, with the number that sells it. */
export default function Preview() {
  return (
    <ElectricBorderCard
      color="#6fc3ff"
      className="flex h-[312px] w-full max-w-[300px] flex-col rounded-[24px] bg-[#0a1230] p-6 font-sans text-white"
    >
      <h3 className="text-[18px] font-medium leading-none">Volt home charger</h3>
      <p className="mt-auto">
        <span className="block text-[84px] font-semibold leading-[0.8] tracking-[-0.07em]">
          18<span className="ml-2 text-[30px] tracking-[-0.04em]">min</span>
        </span>
        <span className="mt-4 block text-[17px] leading-snug text-[#b9c8ee]">From empty to 80%, in your own garage.</span>
      </p>
      <a
        href="#electric-border-card"
        className="mt-6 flex select-none items-center justify-between gap-2 whitespace-nowrap rounded-[12px] bg-[#6fc3ff] px-4 py-4 text-[17px] font-semibold leading-none text-[#0a1230] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-3 focus-visible:ring-offset-[#0a1230]"
      >
        Get it fitted
        <span className="tabular-nums">$640</span>
      </a>
    </ElectricBorderCard>
  );
}
