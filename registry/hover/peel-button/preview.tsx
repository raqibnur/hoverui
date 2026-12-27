import { PeelButton } from "./peel-button";

/**
 * A sticker, for something you would peel. The button mirrors its face to peel the nearest corner,
 * and `--hui-y` says when, so the light on the face stays above it.
 */
export default function Preview() {
  return (
    <PeelButton
      size={38}
      faceClassName="bg-[linear-gradient(calc(90deg+90deg*var(--hui-y,1)),#fffaf0,#f5e8d5)] text-[#46170a] [box-shadow:inset_0_calc(2px*var(--hui-y,1))_2px_#fff,inset_0_calc(-3px*var(--hui-y,1))_6px_rgb(130_70_40/0.14)]"
      backClassName="bg-[#d9c6ac]"
      underClassName="bg-[#e0633d]"
      type="button"
      className={[
        "h-16 cursor-pointer select-none whitespace-nowrap rounded-2xl px-12 text-lg font-semibold focus-visible:ring-[3px] focus-visible:ring-[#c2512f]",
      ].join(" ")}
    >
      Get a sample
    </PeelButton>
  );
}
