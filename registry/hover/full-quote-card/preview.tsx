import { FullQuoteCard } from "./full-quote-card";

/**
 * A customer's words, for the section where a page asks to be believed. The short version is for
 * people going past. The whole of it, with everything that was left out, is for whoever stops.
 */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[400px]">
      <FullQuoteCard
        quote="I put it off for a year, if I’m honest. *We close the books in*, what, *two days*? It used to take three weeks, and somebody always cried."
        quoteClassName="bg-[#ff7d5c] px-5 pt-5 pb-6 font-semibold tracking-[-0.03em] text-[#2b0a05] after:absolute after:top-full after:left-7 after:h-5 after:w-7 after:bg-[#ff7d5c] after:content-[''] after:[clip-path:polygon(0_0,100%_0,0_100%)] @[360px]:px-6"
        shortClassName="text-[38px] leading-none @[360px]:text-[54px]"
        fullClassName="text-[17px] leading-[1.4] @[360px]:text-[21px]"
      >
        <a
          href="#full-quote-card"
          className="mt-7 flex items-center gap-3 rounded-sm pl-2 text-[15px] leading-tight [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
        >
          <Face />
          <span className="font-semibold">
            Marta Lind
            <span className="block font-normal opacity-75">Fjord Bikes</span>
          </span>
          <span className="ml-auto font-medium whitespace-nowrap underline decoration-1 underline-offset-4">Full story</span>
        </a>
      </FullQuoteCard>
    </div>
  );
}

function Face() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-12 shrink-0 rounded-full">
      <path fill="#ffd34f" d="M0 0h48v48H0z" />
      <path fill="#e9e4dc" d="M10 38V22a14 14 0 0 1 28 0v16z" />
      <path fill="#1f5c4a" d="M6 48c1-9 8-12 18-12s17 3 18 12z" />
      <path fill="#d99a78" d="M20 30h8v7a4 4 0 0 1-8 0z" />
      <path fill="#efb795" d="M15 20h18v5a9 9 0 0 1-18 0z" />
      <path fill="#e9e4dc" d="M14 21c0-8 5-11 11-11s9 4 9 11c-7 0-11-2-13-5-1 3-3 5-7 5z" />
      <g fill="none" stroke="#2b0a05" strokeWidth="1.3" strokeLinecap="round">
        <circle cx="20" cy="24" r="3" />
        <circle cx="28" cy="24" r="3" />
        <path d="M23 24h2M21.500 30.500c1.500 1.300 3.500 1.300 5 0" />
      </g>
    </svg>
  );
}
