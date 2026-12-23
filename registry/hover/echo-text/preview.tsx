import { EchoText } from "./echo-text";

/** A word that means what it does. */
export default function Preview() {
  return (
    <a
      href="#echo-text"
      className="block [touch-action:pan-y_pinch-zoom] rounded-2xl px-6 py-5 text-[var(--ink)] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]"
    >
      <EchoText
        paper="var(--paper)"
        className="font-display text-[68px] font-semibold leading-none tracking-tight"
      >
        Encore
      </EchoText>
    </a>
  );
}
