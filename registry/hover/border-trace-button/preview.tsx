import { BorderTraceButton } from "./border-trace-button";

export default function Preview() {
  return (
    <BorderTraceButton
      traceColor="#ffd27a"
      type="button"
      className={[
        "h-16 cursor-pointer select-none whitespace-nowrap rounded-full px-10 text-lg font-semibold bg-[linear-gradient(#3d4478,#2b3059)] text-white focus-visible:ring-[3px]! focus-visible:ring-[#6f7bd0]!",
        "shadow-[inset_0_1px_2px_rgb(255_255_255/0.3),inset_0_-4px_8px_rgb(5_8_30/0.35)]",
      ].join(" ")}
    >
      Dim the lights
    </BorderTraceButton>
  );
}
