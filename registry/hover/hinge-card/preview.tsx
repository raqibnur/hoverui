import { HingeCard } from "./hinge-card";

/** Round bumps along every side. The inside's are smaller, so none of it shows while it is shut. */
const cover =
  "[mask:radial-gradient(circle_10px,#000_95%,transparent)_0_0/20px_20px_round,linear-gradient(#000_0_0)_center/calc(100%_-_20px)_calc(100%_-_20px)_no-repeat]";
const inside =
  "[mask:radial-gradient(circle_8px,#000_95%,transparent)_0_0/20px_20px_round,linear-gradient(#000_0_0)_center/calc(100%_-_20px)_calc(100%_-_20px)_no-repeat]";

/** A menu. What is inside is only a pleasure to find: the news is on the cover, for everyone. */
export default function Preview() {
  return (
    <HingeCard
      as="a"
      href="#hinge-card"
      className="h-[280px] w-[240px] select-none font-serif text-[#ffe9b8] focus-visible:ring-[#2f8565] focus-visible:ring-offset-4 focus-visible:ring-offset-white"
      coverClassName={`bg-[#1f5a46] ${cover}`}
      insideClassName={`bg-[#ffb52e] px-4 text-[#7a2413] ${inside}`}
      inside={
        <span className="flex h-full items-center justify-between">
          <svg viewBox="0 0 30 150" aria-hidden className="h-[170px]" fill="currentColor">
            <path d="M3 4v34c0 9 4 14 9 16v90a3 3 0 0 0 6 0V54c5-2 9-7 9-16V4h-4v32h-4V4h-8v32H7V4Z" />
          </svg>
          <svg viewBox="0 0 30 150" aria-hidden className="h-[170px]" fill="currentColor">
            <path d="M10 4c12 10 16 40 14 72h-8v68a3 3 0 0 1-6 0Z" />
          </svg>
        </span>
      }
    >
      <span className="absolute inset-[18px] border border-current opacity-60" />
      <span className="flex h-full flex-col items-center justify-center gap-5 text-center">
        <svg viewBox="0 0 60 64" aria-hidden className="h-[72px]">
          <path d="M30 2c7 9 9 14 9 19a9 9 0 0 1-18 0c0-5 2-10 9-19Z" fill="#ffb52e" />
          <path d="M30 13c3 4 4 6 4 9a4 4 0 0 1-8 0c0-3 1-5 4-9Z" fill="#fff6dc" />
          <path d="M24 33h12v22H24Z" fill="#ffe9b8" />
          <path d="M10 55h40l-5 7H15Z" fill="#ffb52e" />
        </svg>
        <span className="text-[34px] italic leading-[0.95] tracking-[-0.03em]">
          Supper
          <br />
          at eight
        </span>
      </span>
    </HingeCard>
  );
}
