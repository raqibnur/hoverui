import { ScrambleButton } from "./scramble-button";

export default function Preview() {
  return (
    <ScrambleButton
      type="button"
      className={[
        "h-16 cursor-pointer select-none whitespace-nowrap rounded-full px-10 font-mono text-lg font-medium bg-[linear-gradient(#ffdf5e,#f7c21c)] text-[#1b1704] focus-visible:ring-[3px]! focus-visible:ring-[#9a7200]!",
        "shadow-[inset_0_2px_2px_rgb(255_255_255/0.7),inset_0_-4px_8px_rgb(140_90_0/0.28)]",
      ].join(" ")}
    >
      Unlock door
    </ScrambleButton>
  );
}
