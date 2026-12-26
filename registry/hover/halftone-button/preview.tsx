import { HalftoneButton } from "./halftone-button";

/** Ink on paper, which is what a halftone is for. */
export default function Preview(settings: { columns?: number }) {
  return (
    <HalftoneButton
      {...settings}
      fillColor="#1f2f8f"
      fillTextColor="#fff"
      type="button"
      className={[
        "h-16 select-none whitespace-nowrap rounded-full px-10 text-lg font-semibold bg-[#ffc2da] text-[#1f2f8f] focus-visible:ring-[3px] focus-visible:ring-[#5a6bd6]",
        "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:content-[''] after:shadow-[inset_0_2px_2px_rgb(255_255_255/0.5),inset_0_-4px_7px_rgb(31_47_143/0.2)]",
      ].join(" ")}
    >
      Send to print
    </HalftoneButton>
  );
}
