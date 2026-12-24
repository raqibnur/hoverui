import { TradePlacesButton } from "./trade-places-button";

/** It does what it says. */
export default function Preview() {
  return (
    <TradePlacesButton
      className="rounded-full bg-[var(--ink)] py-1.5 pl-1.5 pr-1.5 text-sm font-medium text-[var(--paper)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
      iconClassName="size-9 rounded-full bg-[var(--paper)] text-[var(--ink)]"
      icon={
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 8.5h15M15.5 5 19 8.5 15.5 12M20 15.5H5M8.5 12 5 15.5 8.5 19" />
        </svg>
      }
    >
      <span className="px-2">Swap seats</span>
    </TradePlacesButton>
  );
}
