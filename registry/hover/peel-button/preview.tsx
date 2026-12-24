import { PeelButton } from "./peel-button";

/** A sticker, for something you would peel. */
export default function Preview() {
  return (
    <PeelButton
      size={32}
      faceClassName="bg-[var(--ink)] text-[var(--paper)]"
      backClassName="bg-[#cfc9bd]"
      underClassName="bg-[var(--brand)]"
      className="rounded-xl px-11 py-4 text-sm font-medium focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
    >
      Order a sample
    </PeelButton>
  );
}
