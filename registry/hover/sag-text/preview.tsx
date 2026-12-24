import { SagText } from "./sag-text";

/** Held at both ends, and it gives where you lean on it. */
export default function Preview() {
  return (
    <a
      href="#sag-text"
      className="block rounded-2xl px-5 py-6 text-[var(--ink)] [touch-action:pan-y_pinch-zoom] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]"
    >
      <SagText className="font-display text-[52px] font-semibold leading-none tracking-tight">
        Hammock
      </SagText>
    </a>
  );
}
