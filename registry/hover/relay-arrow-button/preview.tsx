import { RelayArrowButton } from "./relay-arrow-button";

/**
 * The arrow gets a disc of its own because the disc is the window: with a visible edge to
 * leave through and arrive from, the handoff reads at a glance.
 */
export default function Preview() {
  return (
    <RelayArrowButton
      className="rounded-full bg-[var(--ink)] py-1.5 pl-5 pr-1.5 text-sm font-medium text-[var(--paper)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
      iconClassName="size-8 rounded-full bg-[var(--paper)] text-base text-[var(--ink)]"
    >
      View case study
    </RelayArrowButton>
  );
}
