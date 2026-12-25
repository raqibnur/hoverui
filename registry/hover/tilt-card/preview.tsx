import { TiltCard } from "./tilt-card";

/** A membership card, the size and shape of the real thing. */
export default function Preview(settings: { maxTilt?: number; perspective?: number }) {
  return (
    <TiltCard
      {...settings}
      sheenLight="#ffe0b8"
      sheenShade="#7a1500"
      className="aspect-[1.586] w-full max-w-[380px] rounded-[16px] bg-[#ff6a2b] font-sans text-[#2b0a00]"
    >
      <svg viewBox="0 0 380 240" aria-hidden className="absolute inset-0 size-full" fill="none" stroke="#2b0a00" strokeOpacity="0.16" strokeWidth="1.5">
        {Array.from({ length: 13 }, (_, i) => (
          <circle key={i} cx="318" cy="44" r={26 + i * 24} />
        ))}
      </svg>
      <a
        href="#tilt-card"
        className="relative flex h-full select-none flex-col justify-between rounded-[inherit] p-5 [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2b0a00] sm:p-6"
      >
        <span className="flex items-start justify-between">
          <span className="text-[24px] font-semibold leading-[0.95] tracking-[-0.05em] sm:text-[30px]">
            Common
            <br />
            Room
          </span>
          <svg viewBox="0 0 48 30" aria-hidden className="h-7 sm:h-8">
            <circle cx="15" cy="15" r="15" fill="#2b0a00" />
            <circle cx="33" cy="15" r="13.5" fill="#fff1de" stroke="#2b0a00" strokeWidth="3" />
          </svg>
        </span>
        <span className="flex items-end justify-between leading-none">
          <span>
            <span className="block text-[18px] font-semibold tracking-[-0.02em]">Mina Okafor</span>
            <span className="mt-1.5 block text-[15px]">Member since 2019</span>
          </span>
          <span className="font-mono text-[16px] tabular-nums">0412</span>
        </span>
      </a>
    </TiltCard>
  );
}
