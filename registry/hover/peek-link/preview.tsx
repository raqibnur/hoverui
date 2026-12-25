import { PeekLink } from "./peek-link";

/** Drawn here so nothing has to load. Swap each one for an `<img>` of your own. */
const bergen = (
  <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="200" height="200" fill="#b9d3dc" />
    <path d="M0 96 46 40l34 32 40-52 80 72v40H0Z" fill="#7b9c9c" />
    <path d="m120 20 18 17-14 6-9-6-9 3Z" fill="#f4f7f5" />
    {["#c8442f", "#f2efe4", "#e0a02f", "#a63524", "#dfe3dc"].map((wall, i) => (
      <g key={i} transform={`translate(${i * 40} 0)`}>
        <path d={`M0 146V${96 - (i % 2) * 8}l20-18 20 18v${50 + (i % 2) * 8}Z`} fill={wall} />
        <path d={`M-2 ${98 - (i % 2) * 8} 20 ${77 - (i % 2) * 8}l22 21`} fill="none" stroke="#3b3a3d" strokeWidth="4" />
        <path d="M9 100h8v12H9Zm14 0h8v12h-8ZM9 122h8v12H9Zm14 0h8v24h-8Z" fill="#2f3b45" />
      </g>
    ))}
    <path d="M0 146h200v54H0Z" fill="#2f5d70" />
    <path d="M18 162h46m30 8h60M40 184h34m52 4h50" stroke="#8fb7c0" strokeWidth="3" strokeLinecap="round" />
    <path d="M112 156h52l-9 15h-34Z" fill="#f6f2e8" />
    <path d="M136 156v-32l20 28Z" fill="#c8442f" />
  </svg>
);

const lisbon = (
  <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="200" height="200" fill="#8cc7e8" />
    <circle cx="150" cy="38" r="17" fill="#fff0bd" />
    <path d="M0 40h50v160H0Z" fill="#f0c9b0" />
    <path d="M150 74h50v126h-50Z" fill="#f7ead2" />
    <path d="M0 40h54v8H0Zm146 34h54v8h-54Z" fill="#c55a38" />
    <path d="M10 62h12v20H10Zm20 0h12v20H30ZM10 98h12v20H10Zm20 0h12v20H30Zm130-2h12v20h-12Zm20 0h12v20h-12Z" fill="#4d7f96" />
    <path d="M0 176 200 150v50H0Z" fill="#8a8580" />
    <path d="m0 188 200-27M0 197l200-27" stroke="#d6d0c6" strokeWidth="2" />
    <path d="M0 26 200 8" stroke="#46505a" strokeWidth="1.5" />
    <g transform="rotate(-6 100 130)">
      <path d="m100 78 14-30" stroke="#46505a" strokeWidth="3" />
      <rect x="52" y="76" width="100" height="88" rx="9" fill="#f7bd1b" />
      <path d="M48 80a9 9 0 0 1 9-9h90a9 9 0 0 1 9 9v4H48Z" fill="#fff6dc" />
      <path d="M52 134h100v9H52Z" fill="#fff6dc" />
      <path d="M62 92h24v32H62Zm29 0h24v32H91Zm29 0h22v32h-22Z" fill="#33505e" />
      <circle cx="102" cy="150" r="6" fill="#fffbe9" />
      <path d="M66 164h22v8H66Zm50 0h22v8h-22Z" fill="#33302e" />
    </g>
  </svg>
);

const kyoto = (
  <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="200" height="200" fill="#f6cfa6" />
    <circle cx="100" cy="86" r="42" fill="#fff0cf" />
    <path d="M0 126c36-30 66-26 96-10s70 12 104-18v102H0Z" fill="#b98a86" />
    <path d="M0 158c50-16 140-16 200 0v42H0Z" fill="#5c4a55" />
    <path d="M78 200 94 152h12l16 48Z" fill="#e8d3b8" />
    <path d="M24 56c50 11 102 11 152 0l4 13c-54 11-106 11-160 0Z" fill="#33262e" />
    <path d="M30 69c48 9 92 9 140 0v9c-48 8-92 8-140 0Zm8 25h124v10H38Z" fill="#d8432b" />
    <path d="M52 76h14l-4 106H46Zm82 0h14l6 106h-16Z" fill="#d8432b" />
    <path d="M92 78h16v18H92Z" fill="#33262e" />
    <path d="M0 14c22 2 34 8 46 20" fill="none" stroke="#5b3a33" strokeWidth="4" strokeLinecap="round" />
    <g fill="#c9372c">
      <circle cx="8" cy="8" r="13" />
      <circle cx="26" cy="22" r="8" />
      <circle cx="194" cy="188" r="16" />
    </g>
    <g fill="#e8703a">
      <circle cx="4" cy="30" r="8" />
      <circle cx="44" cy="34" r="6" />
      <circle cx="176" cy="196" r="11" />
    </g>
  </svg>
);

const place = [
  "rounded-md bg-[#e6def8] px-1.5 py-0.5 font-medium text-[#4a3391]",
  "focus-visible:ring-[#4a3391]",
].join(" ");

const photo =
  "rounded-[10px] border-2 border-white shadow-[0_18px_36px_-12px_rgb(40_30_20/0.5),0_2px_6px_rgb(40_30_20/0.18)] [@media(hover:hover)_and_(pointer:fine)]:rounded-[22px] [@media(hover:hover)_and_(pointer:fine)]:border-[6px]";

export default function Preview() {
  return (
    <div className="relative w-full max-w-[390px] rounded-[28px] bg-[#fffdf7] p-6 font-sans text-[17px] leading-[1.9] text-[#2c2723] shadow-[0_28px_56px_-28px_rgb(50_40_30/0.55),0_0_0_1px_rgb(50_40_30/0.06),inset_0_-3px_8px_rgb(120_90_50/0.06)] sm:p-8">
      <svg viewBox="0 0 48 56" aria-hidden className="absolute right-5 top-5 w-10 rotate-6 drop-shadow-[0_2px_2px_rgb(50_40_30/0.25)] sm:right-7 sm:top-6 sm:w-12">
        <rect width="48" height="56" rx="2" fill="#fff" stroke="#d9cfbf" strokeDasharray="3 2.5" strokeWidth="2" />
        <rect x="5" y="5" width="38" height="46" fill="#e2563b" />
        <path d="M11 32c7-1 9-9 16-10 5-1 8 2 11 1-2 3-6 4-9 7-4 4-9 6-18 2Z" fill="#fff3de" />
        <path d="M22 26c-4-5-9-7-13-7 2 5 6 9 11 10Z" fill="#ffd27a" />
      </svg>
      <p>Hello,</p>
      <p className="mt-3">
        I grew up in{" "}
        <PeekLink href="#peek-link" peek={bergen} peekRatio="1" peekClassName={photo} className={place}>
          Bergen
        </PeekLink>
        , moved to{" "}
        <PeekLink href="#peek-link" peek={lisbon} peekRatio="1" peekClassName={photo} className={place}>
          Lisbon
        </PeekLink>{" "}
        for the light, and spend every autumn in{" "}
        <PeekLink href="#peek-link" peek={kyoto} peekRatio="1" peekClassName={photo} className={place}>
          Kyoto
        </PeekLink>
        .
      </p>
      <p className="mt-3 font-serif text-xl italic text-[#6b6058]">Mara</p>
    </div>
  );
}
