import { EchoText } from "./echo-text";

/** `paper` fills the outlines. Here it is a colour, so they work on any background. */
export default function Preview() {
  return (
    <a
      href="#echo-text"
      className={[
        "block select-none whitespace-nowrap rounded-xl px-3 py-2 font-sans text-[56px] font-semibold leading-[1.1] tracking-[-0.05em] text-[#d9472b] sm:text-[72px]",
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
        "[touch-action:pan-y_pinch-zoom]",
      ].join(" ")}
    >
      <EchoText paper="#ffd23f">Encore</EchoText>
    </a>
  );
}
