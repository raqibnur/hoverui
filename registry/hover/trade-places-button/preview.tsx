import { TradePlacesButton } from "./trade-places-button";

export default function Preview() {
  return (
    <TradePlacesButton
      type="button"
      className={[
        "h-16 cursor-pointer select-none rounded-full p-2.5 text-lg font-semibold bg-[linear-gradient(#3f66ea,#2444c0)] text-white focus-visible:ring-[3px] focus-visible:ring-[#5474e8]",
        "shadow-[inset_0_2px_3px_rgb(255_255_255/0.4),inset_0_-4px_8px_rgb(5_15_80/0.35)]",
      ].join(" ")}
      iconClassName="size-11 rounded-full bg-white text-[#2444c0]"
      icon={
        <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 8.5h15M15.5 5 19 8.5 15.5 12M20 15.5H5M8.5 12 5 15.5 8.5 19" />
        </svg>
      }
    >
      <span className="px-4">Swap seats</span>
    </TradePlacesButton>
  );
}
