import { MagneticButton } from "./magnetic-button";

export default function Preview() {
  return (
    <MagneticButton
      type="button"
      className={[
        "h-16 cursor-pointer select-none whitespace-nowrap rounded-full px-10 text-lg font-semibold bg-[linear-gradient(#d4351f,#ad200d)] text-white focus-visible:ring-[3px]! focus-visible:ring-[#e0503a]!",
        "shadow-[inset_0_2px_3px_rgb(255_255_255/0.45),inset_0_-4px_8px_rgb(80_0_0/0.3)]",
      ].join(" ")}
    >
      Stick around
    </MagneticButton>
  );
}
