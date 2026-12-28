import { WeighCard } from "./weigh-card";

/** One cherry. Drawn so nothing has to load: use cut-out photos of what you sell. */
function Cherry({ turn, className, leaf }: { turn: number; className: string; leaf?: boolean }) {
  return (
    <svg viewBox="0 0 100 140" aria-hidden className={`block w-[19cqw] overflow-visible ${className}`}>
      <defs>
        <radialGradient id={`cherry-${turn}`} cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#ff6a78" />
          <stop offset="0.38" stopColor="#dd1535" />
          <stop offset="0.8" stopColor="#9c0726" />
          <stop offset="1" stopColor="#74041f" />
        </radialGradient>
      </defs>
      <g transform={`rotate(${turn} 50 92)`}>
        <path d="M50 58C49 38 55 18 68 6" fill="none" stroke="#5c8a2e" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M64 9l9-5" stroke="#4b7324" strokeWidth="7" strokeLinecap="round" />
        {leaf && (
          <>
            <path d="M66 10C46-4 20 2 8 24c22 8 46 4 58-14Z" fill="#6fae3a" />
            <path d="M66 10C48 10 28 14 12 23" fill="none" stroke="#3f7423" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        <path d="M50 58c10-9 46-6 46 32 0 28-20 46-46 46S4 118 4 90c0-38 36-41 46-32Z" fill={`url(#cherry-${turn})`} />
        <path d="M34 62c8 6 24 6 32 0-6-4-12-4-16-1-4-3-10-3-16 1Z" fill="#6d0520" opacity="0.6" />
        <path d="M17 88c1-11 7-18 15-20" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" opacity="0.8" />
        <path d="M82 104c-4 10-11 17-20 20" fill="none" stroke="#ff8a97" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
      </g>
    </svg>
  );
}

/** Something sold by weight, in a food shop. Point at it to find out what you would pay. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[318px]">
      <WeighCard
        weight={240}
        unit="g"
        label="Buy the cherries"
        price="$4.20"
        href="#weigh-card"
        className="items-stretch rounded-[26px] bg-[linear-gradient(#e9ebf7,#fafaff)] p-3 font-sans"
      >
        <Cherry turn={-14} className="-mr-[2.5cqw] mt-[5cqw]" />
        <Cherry turn={8} leaf className="mb-[5cqw]" />
        <Cherry turn={24} className="-ml-[2.5cqw] mt-[6cqw]" />
      </WeighCard>
    </div>
  );
}
