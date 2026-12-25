import { RevealCard } from "./reveal-card";

/**
 * An instant photo. The picture stepping back is what makes the wide white edge that the name
 * is written on. It is drawn here so nothing has to load: swap it for an `<img>` of your own.
 */
export default function Preview() {
  return (
    <RevealCard
      saturation={0.75}
      className="w-[244px] -rotate-3 rounded-[3px] bg-[#fffdf6] p-3"
      caption={
        <a
          href="#reveal-card"
          className={[
            "flex h-[50px] select-none items-center justify-center font-serif text-[23px] italic text-[#2a2620]",
            "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1b6b66]",
          ].join(" ")}
        >
          Two pears, Sunday
        </a>
      }
    >
      <svg viewBox="66 -18 230 251" preserveAspectRatio="xMidYMid slice" aria-hidden className="block h-[240px] w-full">
        <path d="M0-20H350V172H0Z" fill="#1f7a74" />
        <path d="M0 172H350V240H0Z" fill="#15605b" />
        <ellipse cx="146" cy="190" rx="52" ry="8" fill="#0d4a46" />
        <ellipse cx="222" cy="196" rx="46" ry="8" fill="#0d4a46" />
        <path d="M143 62c18 0 22 17 26 36 5 24 27 34 27 60 0 24-22 36-53 36s-53-12-53-36c0-26 22-36 27-60 4-19 8-36 26-36Z" fill="#ffcf4a" />
        <path d="M143 62c-18 0-22 17-26 36-5 24-27 34-27 60 0 24 22 36 53 36-26-8-34-22-30-44 4-22 16-30 18-52 1-14 4-28 12-36Z" fill="#f4b02f" />
        <path d="M144 64c-1-12 2-20 9-28" fill="none" stroke="#5b3416" strokeWidth="5" strokeLinecap="round" />
        <path d="M152 44c8-14 22-17 36-12-6 14-20 19-36 12Z" fill="#9fd36a" />
        <path d="M226 92c15 1 17 15 19 30 3 19 21 28 20 48-1 19-19 29-44 28s-42-13-41-32c1-20 20-27 25-46 4-15 7-29 21-28Z" fill="#ff8a4c" />
        <path d="M227 94c1-9 5-15 11-20" fill="none" stroke="#5b3416" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </RevealCard>
  );
}
