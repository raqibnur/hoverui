import { HalftoneButton } from "./halftone-button";

/** Ink on paper, which is what a halftone is for. */
export default function Preview(settings: { columns?: number }) {
  return (
    <HalftoneButton
      {...settings}
      fillColor="var(--ink)"
      fillTextColor="var(--paper)"
      className="h-14 rounded-full bg-[var(--surface)] shadow-[inset_0_0_0_1px_var(--ink)] px-9 text-[17px] font-medium tracking-[-0.01em] text-[var(--ink)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
    >
      Send to print
    </HalftoneButton>
  );
}
