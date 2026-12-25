"use client";

import * as React from "react";

import { LiquidFillButton } from "./liquid-fill-button";

const READ = 14;

const round = [
  "flex size-11 shrink-0 sm:size-12 items-center justify-center rounded-full bg-white text-[#0c6b45]",
  "shadow-[0_0_0_1px_rgb(20_40_30/0.08),0_3px_8px_-2px_rgb(20_40_30/0.18),inset_0_-3px_6px_rgb(20_40_30/0.05)]",
  "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
  "aria-disabled:text-[#0c6b45]/30 aria-disabled:active:[transform:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0c6b45]",
].join(" ");

/** A reading goal. The colours belong to the widget, so it looks the same on any page. */
export default function Preview() {
  const [goal, setGoal] = React.useState(30);

  return (
    <div className="w-full max-w-[350px] rounded-[40px] bg-[#8a9488]/20 p-2 font-sans text-[#1d2b24]">
      <div className="rounded-[32px] bg-white p-4 shadow-[0_24px_48px_-20px_rgb(20_40_30/0.35),0_2px_4px_rgb(20_40_30/0.06)] sm:p-6">
        <div className="flex items-center justify-between gap-2 text-sm font-medium">
          <span className="text-[#5d6b63]">Tonight</span>
          <span className="flex items-center gap-1.5 rounded-full bg-[#fff0dc] py-1 pl-2 pr-3 text-[#96450a] shadow-[inset_0_0_6px_rgb(255_150_50/0.25)]">
            <svg viewBox="0 0 24 24" aria-hidden className="size-4">
              <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.5-6.5 1 .5 1.5 1.5 1.8 2.5C11.5 8 12.5 5 12 2Z" fill="#ff7a1a" />
              <path d="M12 12c.5 2 2.5 2.8 2.5 5a2.5 2.5 0 0 1-5 0c0-2 2-3 2.5-5Z" fill="#ffd27a" />
            </svg>
            9 nights
          </span>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <svg viewBox="11 9 43 52" aria-hidden className="h-[68px] shrink-0 drop-shadow-[0_6px_8px_rgb(20_40_30/0.22)]">
            <path d="M14 10h34a4 4 0 0 1 4 4v40H18a6 6 0 0 1-6-6V12a2 2 0 0 1 2-2Z" fill="#e2563b" />
            <path d="M18 45h34v9H18a4.5 4.5 0 0 1 0-9Z" fill="#fdf3e1" />
            <path d="M19 48.5h33M19 51h33" stroke="#dccdb0" strokeWidth="1" />
            <path d="M12 12a2 2 0 0 1 2-2h4v35c-3 0-5 1-6 3Z" fill="#b83c26" />
            <circle cx="35" cy="24" r="8" fill="#ffd27a" />
            <path d="M23 38c5-7 9-7 13-3 4-4 7-3 11 3Z" fill="#7d2417" />
            <path d="M42 45h6v15l-3-3-3 3Z" fill="#0c6b45" />
          </svg>
          <p>
            <span className="block text-[40px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
              {READ}
            </span>
            <span className="mt-1 block text-[15px] text-[#5d6b63] tabular-nums">of {goal} pages</span>
          </p>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#e7ece8] shadow-[inset_0_1px_2px_rgb(20_40_30/0.14)]">
          <div
            className="size-full rounded-full bg-[#ffb52e] shadow-[inset_0_2px_2px_rgb(255_255_255/0.5),inset_0_-2px_3px_rgb(190_90_0/0.3)] [transition:transform_260ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:[transition:none]"
            style={{ transform: `translateX(${Math.round((READ / goal) * 100) - 100}%)` }}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 min-[360px]:flex-nowrap">
          <button type="button" aria-label="Five pages fewer" aria-disabled={goal <= 20} onClick={() => setGoal(Math.max(20, goal - 5))} className={round}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>
          <LiquidFillButton
            type="button"
            fillColor="linear-gradient(#dcfb7a, #b9ea3c)"
            fillTextColor="#12301f"
            className={[
              "h-14 basis-full select-none whitespace-nowrap max-[359px]:order-first min-[360px]:flex-1 min-[360px]:basis-0 rounded-full bg-[linear-gradient(#14895a,#0c6b45)] px-3 text-[15px] font-semibold text-white sm:text-base",
              "shadow-[0_10px_20px_-8px_rgb(12_107_69/0.65)] focus-visible:ring-[#0c6b45]!",
              // The gloss sits above the fill, so the button keeps its material while it floods.
              "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:shadow-[inset_0_2px_3px_rgb(255_255_255/0.45),inset_0_-4px_8px_rgb(0_40_20/0.25)] after:content-['']",
            ].join(" ")}
          >
            Keep reading
          </LiquidFillButton>
          <button type="button" aria-label="Five pages more" aria-disabled={goal >= 60} onClick={() => setGoal(Math.min(60, goal + 5))} className={round}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M5 12h14M12 5v14" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
