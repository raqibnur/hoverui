import { SagText } from "./sag-text";

function Palm({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 100 190" aria-hidden className={className}>
      <path d="M40 190C46 140 52 96 66 52l9 3C64 98 60 142 60 190Z" fill="#a9673a" />
      <path d="M44 160l17 2M48 132l15 2M53 104l13 3M59 78l11 3" stroke="#7f4a26" strokeWidth="3" />
      <g fill="#1f9460">
        <path d="M70 54C58 30 34 24 8 38c24-1 42 5 62 16Z" />
        <path d="M70 54C46 46 24 56 14 82c18-16 34-24 56-28Z" />
        <path d="M70 54C70 28 52 10 28 8c20 10 32 24 42 46Z" />
      </g>
      <g fill="#2fb377">
        <path d="M70 54C76 30 90 20 100 22c-10 6-20 16-30 32Z" />
        <path d="M70 54c14-8 26-4 30 8-10-6-18-8-30-8Z" />
        <path d="M70 54c12 4 18 18 14 34-4-14-8-24-14-34Z" />
      </g>
    </svg>
  );
}

/** One product in a garden shop. The word is slung between the trees, so it hangs like one. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[450px] font-sans">
      <a
        href="#sag-text"
        draggable={false}
        aria-label="Hammock, yours from $89"
        className={[
          "relative block h-[50cqw] select-none rounded-[4cqw]",
          "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
          // Without the second, Safari picks the link up under a finger that goes slowly.
          "[touch-action:pan-y_pinch-zoom] [-webkit-touch-callout:none]",
        ].join(" ")}
      >
        {/* The island, and the price written in the sand. */}
        <span className="absolute inset-x-0 bottom-0 flex h-[13.5cqw] items-center justify-center rounded-[50%] bg-[#f2cf8f] pt-[1cqw] text-[max(13px,4.2cqw)] leading-none font-medium tracking-[-0.02em] text-[#4a2c10]">
          Yours from $89
        </span>
        <Palm className="absolute bottom-[6cqw] left-[1cqw] w-[23cqw]" />
        <Palm className="absolute right-[1cqw] bottom-[6cqw] w-[23cqw] -scale-x-100" />
        {/* The ropes, from each trunk to the end of the word. */}
        <svg viewBox="0 0 100 50" aria-hidden className="absolute inset-0 size-full">
          <path d="M14.6 23.4 22.6 25.4M85.4 23.4 77.4 25.4" stroke="#c9a06a" strokeWidth="0.7" strokeLinecap="round" />
        </svg>
        <span className="absolute inset-x-0 top-[18.5cqw] flex justify-center">
          <SagText className="text-[12.2cqw] leading-[1.1] font-bold tracking-[-0.05em] text-[#3f6fe0]">Hammock</SagText>
        </span>
      </a>
    </div>
  );
}
