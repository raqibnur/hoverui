import { EchoText } from "./echo-text";

/** One of the two cones. */
function Cone() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="w-[17cqw] shrink-0">
      <circle cx="50" cy="50" r="50" fill="#2a0d08" />
      <circle cx="50" cy="50" r="41" fill="none" stroke="#5c2318" strokeWidth="4" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="#5c2318" strokeWidth="4" />
      <circle cx="50" cy="50" r="13" fill="#ffd9a0" />
    </svg>
  );
}

/** A portable speaker, for the top of its own page. The word is as loud as you make it. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[430px] font-sans">
      <a
        href="#echo-text"
        draggable={false}
        className={[
          "relative mt-[7cqw] block select-none rounded-[6cqw] bg-[#c9341d] px-[4.5cqw] pt-[7cqw] pb-[6cqw] text-[#fff0d6]",
          "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e0533c]",
          // Without the second, Safari picks the link up under a finger that goes slowly.
          "[touch-action:pan-y_pinch-zoom] [-webkit-touch-callout:none]",
          // The handle.
          "before:absolute before:bottom-full before:left-1/2 before:h-[7cqw] before:w-[46cqw] before:-translate-x-1/2 before:rounded-t-[4.5cqw] before:border-[2.4cqw] before:border-b-0 before:border-[#8f2010] before:content-['']",
        ].join(" ")}
      >
        <span className="flex items-center justify-between">
          <Cone />
          {/* The outlines are filled with the colour of the speaker, so it shows between them. */}
          <EchoText paper="#c9341d" reach={0.27} className="text-[19cqw] leading-none font-bold tracking-[-0.055em]">
            LOUD
          </EchoText>
          <Cone />
        </span>
        <span className="relative mt-[6.5cqw] block text-center text-[max(14px,4.2cqw)] leading-none font-medium tracking-[-0.02em]">
          Forty hours on one charge
        </span>
      </a>
    </div>
  );
}
