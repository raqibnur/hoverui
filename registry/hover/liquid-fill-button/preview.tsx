import { LiquidFillButton } from "./liquid-fill-button";

export default function Preview() {
  return (
    <LiquidFillButton
      fillColor="linear-gradient(#dcfb7a, #b9ea3c)"
      fillTextColor="#12301f"
      type="button"
      className={[
        "h-16 cursor-pointer select-none whitespace-nowrap rounded-full px-10 text-lg font-semibold bg-[linear-gradient(#128456,#0c6b45)] text-white focus-visible:ring-[3px]! focus-visible:ring-[#3f8f1f]!",
        "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:content-[''] after:shadow-[inset_0_2px_3px_rgb(255_255_255/0.45),inset_0_-4px_8px_rgb(0_40_20/0.25)]",
      ].join(" ")}
    >
      Keep reading
    </LiquidFillButton>
  );
}
