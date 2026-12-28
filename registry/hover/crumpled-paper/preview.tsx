import { CrumpledPaper } from "./crumpled-paper";

const terms = ["Cancel any day.", "Your price stays put.", "Your data is yours."];

/** The bottom of a pricing page, where people look for the catch. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[460px]">
      <div className="flex flex-col gap-3 rounded-[26px] bg-[#ffcf4d] px-4 py-5 @[270px]:px-5 font-sans text-[#2b1d02] @[400px]:flex-row @[400px]:items-center @[400px]:justify-between @[400px]:gap-5 @[400px]:py-6 @[400px]:pr-7 @[400px]:pl-8">
        <div className="@[400px]:w-[170px]">
          <p className="text-[27px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance @[400px]:text-[36px]">
            We threw out the small print.
          </p>
          <p className="mt-3 text-[15px] font-medium @max-[400px]:hidden">Go on, have a look.</p>
        </div>
        {/* The link to your terms. What is on it is normal text, printed on the paper. */}
        <CrumpledPaper
          as="a"
          href="#crumpled-paper"
          className="mx-auto h-[212px] w-full max-w-[206px] shrink-0 focus-visible:ring-[3px] focus-visible:ring-[#2b1d02] focus-visible:ring-offset-4 focus-visible:ring-offset-[#ffcf4d] @[400px]:mx-0 @[400px]:h-[246px]"
          sheetClassName="flex flex-col px-4 pt-5 @[270px]:px-5 pb-4 text-[14px] leading-[1.35] font-medium text-[#23211d]"
        >
          <span className="text-[19px] leading-none font-semibold tracking-[-0.03em]">The small print</span>
          <span className="mt-4 grid gap-2.5 @[400px]:mt-5 @[400px]:gap-3">
            {terms.map((term, i) => (
              <span key={term} className="flex gap-2">
                <span className="text-[#c2410c]">{i + 1}</span>
                <span>{term}</span>
              </span>
            ))}
          </span>
          <span className="mt-auto flex items-end justify-between">
            <span className="text-[12px] text-[#5d584e]">That is all of it.</span>
            <svg viewBox="0 0 64 34" fill="none" aria-hidden="true" className="h-[34px] w-16 text-[#2447d8]">
              <path
                d="M8 6c-1 8-3 15-5 21M3 7c5-2 10-2 11 1s-4 7-9 8c5 0 7 3 9 9 2 4 5-2 7-6 1-3 4-4 5-1s-3 7-6 5 1-7 5-6c1 4 1 7 3 7 3 0 4-8 6-8 1 2-1 7 1 7 3 0 3-7 6-7 2 0 0 7 3 7 4 0 6-4 12-6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </CrumpledPaper>
      </div>
    </div>
  );
}
