import { TumblerPrice } from "./tumbler-price";

const action = [
  "flex h-[52px] select-none items-center justify-center gap-2 rounded-full text-base font-semibold",
  "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7f36b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16181a]",
].join(" ");

/**
 * A studio's balance, which rolls to what it will be on Friday. Both amounts are written out,
 * so nobody has to hover to learn the second one. The digits keep their normal spacing: each one
 * rolls behind its own window, and negative tracking would shave its edge.
 */
export default function Preview() {
  return (
    <div className="w-full max-w-[380px] rounded-[40px] bg-[#858b8f]/25 p-2 font-sans text-white">
      <div className="rounded-[32px] bg-[linear-gradient(#24272a,#16181a_45%)] p-3 shadow-[0_28px_56px_-22px_rgb(0_0_0/0.65),inset_0_1px_0_rgb(255_255_255/0.16),inset_0_0_0_1px_rgb(255_255_255/0.05)]">
        <a
          href="#tumbler-price"
          className="block rounded-[24px] mb-2 px-1 py-4 text-center [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7f36b]"
        >
          <span className="flex justify-center" aria-hidden>
            {[
              ["#ffb52e", "#7a4300", "M12 6.5v11M6.5 12h11M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6"],
              ["#7fb4ff", "#0b3470", "M6 10c2-2 4-2 6 0s4 2 6 0M6 14.5c2-2 4-2 6 0s4 2 6 0"],
              ["#ff8a6b", "#6e1d08", "M6.5 15a5.5 5.5 0 0 1 11 0Z"],
            ].map(([coin, ink, mark], i) => (
              <span
                key={coin}
                className={`flex size-10 items-center justify-center rounded-full ring-[3px] ring-[#212427] shadow-[inset_0_2px_2px_rgb(255_255_255/0.55),inset_0_-3px_4px_rgb(0_0_0/0.2)] ${i ? "-ml-2.5" : ""}`}
                style={{ background: coin }}
              >
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={mark} />
                </svg>
              </span>
            ))}
          </span>
          <span className="mt-4 block text-[15px] text-[#a6adb1]">Studio balance</span>
          <TumblerPrice
            value="$12,480"
            to="$12,935"
            className="mt-1 text-[42px] font-semibold min-[360px]:text-[54px] sm:text-[68px]"
          />
          <span className="mt-1 block text-[15px] font-medium text-[#b7f36b] tabular-nums">$12,935 after Friday</span>
        </a>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className={`${action} bg-[#2d3134] shadow-[inset_0_1px_1px_rgb(255_255_255/0.18),inset_0_-3px_6px_rgb(0_0_0/0.3)]`}
          >
            Request
          </button>
          <button
            type="button"
            className={`${action} bg-[linear-gradient(#cbfb8a,#a5e354)] text-[#17280a] shadow-[inset_0_2px_2px_rgb(255_255_255/0.6),inset_0_-4px_7px_rgb(60_120_0/0.3),0_10px_22px_-10px_rgb(165_227_84/0.6)]`}
          >
            Send
            <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
