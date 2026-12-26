import { SagText } from "./sag-text";

/** Held at both ends, and it gives where you lean on it. */
export default function Preview() {
  return (
    <a
      href="#sag-text"
      className={[
        "block select-none whitespace-nowrap rounded-xl px-3 py-2 font-sans text-[50px] font-semibold leading-[1.1] tracking-[-0.05em] text-[#3f6fe0] sm:text-[64px]",
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
        "[touch-action:pan-y_pinch-zoom]",
      ].join(" ")}
    >
      <SagText>Hammock</SagText>
    </a>
  );
}
