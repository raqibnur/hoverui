import { ClotheslineCards } from "./clothesline-cards";

type Person = {
  name: string;
  does: string;
  says: string;
  /** The card, the wall behind the portrait, and the back of the card. */
  card: string;
  wall: string;
  back: string;
  /** Lit side, middle and shaded side. */
  skin: [string, string, string];
  shirt: [string, string];
  lips: string;
  /** What is drawn behind the head, and what is drawn over the face. */
  behind?: React.ReactNode;
  over: React.ReactNode;
};

/** A workshop's three people, drawn here so that nobody is real. */
const people: Person[] = [
  {
    name: "Ruth",
    does: "Wheels",
    says: "I true every wheel to half a millimetre.",
    card: "bg-[#ffd9c9] text-[#431410]",
    wall: "bg-[radial-gradient(circle_at_30%_15%,#ff9d74,#f4592f)]",
    back: "bg-[linear-gradient(160deg,#c93a16,#a52a0d)] text-[#fff3ec]",
    skin: ["#b87050", "#8f4e35", "#6b3423"],
    shirt: ["#ffe07a", "#f3b01f"],
    lips: "#ffe4d8",
    behind: (
      <g fill="url(#ruth-hair)">
        <circle cx="60" cy="52" r="33" />
        <circle cx="34" cy="62" r="17" />
        <circle cx="86" cy="62" r="17" />
        <circle cx="42" cy="36" r="17" />
        <circle cx="78" cy="36" r="17" />
      </g>
    ),
    over: (
      <>
        <path d="M40 58c1-14 9-20 20-20s19 6 20 20c-5-8-11-11-20-11s-15 3-20 11Z" fill="#3a1b16" />
        <g fill="#fff" fillOpacity="0.2" stroke="#ffd95e" strokeWidth="2.4">
          <circle cx="50" cy="66" r="8.2" />
          <circle cx="70" cy="66" r="8.2" />
        </g>
        <path d="M58 65c1-1 3-1 4 0" fill="none" stroke="#ffd95e" strokeWidth="2.4" />
      </>
    ),
  },
  {
    name: "Teo",
    does: "Frames",
    says: "I weld best with the radio off.",
    card: "bg-[#cfe0ff] text-[#0f1f4d]",
    wall: "bg-[radial-gradient(circle_at_30%_15%,#78aaff,#2f66ee)]",
    back: "bg-[linear-gradient(160deg,#2f66ee,#1b3fae)] text-[#eef4ff]",
    skin: ["#ffe0c4", "#f1bd95", "#d3936a"],
    shirt: ["#2c4384", "#101f52"],
    lips: "#fff",
    over: (
      <>
        <path
          d="M39 66c0 24 8 33 21 33s21-9 21-33c-3 7-6 10-11 10-4-3-16-3-20 0-5 0-8-3-11-10Z"
          fill="url(#teo-hair)"
        />
        <path d="M54 82c3 3.4 9 3.4 12 0Z" fill="#fff" />
        <path d="M36 52c0-20 10-31 24-31s24 11 24 31Z" fill="url(#teo-hat)" />
        <path d="M34 50c16-6 36-6 52 0v8c0 2-1 3-3 2.4-15-4.4-31-4.4-46 0-2 .6-3-.4-3-2.4Z" fill="#ffd34d" />
        <path
          d="M43 49v9M51.5 47.6v9M60 47v9M68.5 47.6v9M77 49v9"
          stroke="#d9960f"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.6"
        />
      </>
    ),
  },
  {
    name: "Anouk",
    does: "Front desk",
    says: "I know your bike by its squeak.",
    card: "bg-[#ffe9ae] text-[#42270a]",
    wall: "bg-[radial-gradient(circle_at_30%_15%,#ffdb6b,#f5a90f)]",
    back: "bg-[linear-gradient(160deg,#cc2e70,#a5165a)] text-[#fff0f6]",
    skin: ["#ffdcc0", "#f0b48c", "#d18d66"],
    shirt: ["#f0609a", "#c41f66"],
    lips: "#b22a4c",
    behind: <path d="M29 100V58c0-22 13-35 31-35s31 13 31 35v42c0 3-2 5-5 5H34c-3 0-5-2-5-5Z" fill="url(#anouk-hair)" />,
    over: (
      <>
        <path d="M37 66V54c0-14 9-22 23-22s23 8 23 22v12c-2-3-3-6-3-9-13 2-27 2-40 0 0 3-1 6-3 9Z" fill="url(#anouk-hair)" />
        <path d="M43 42c4-6 10-8 18-8" fill="none" stroke="#7d749c" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
      </>
    ),
  },
];

const hair: Record<string, [string, string]> = {
  "ruth-hair": ["#6a382b", "#2a1210"],
  "teo-hair": ["#c8602b", "#8a3714"],
  "teo-hat": ["#ffe07a", "#f0ab1c"],
  "anouk-hair": ["#4a4263", "#171420"],
};

/** Put an `<img>` in place of this. */
function Portrait({ name, skin, shirt, lips, behind, over }: Person) {
  const id = name.toLowerCase();
  return (
    <svg viewBox="0 0 120 130" preserveAspectRatio="xMidYMax slice" aria-hidden className="absolute inset-0 size-full">
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor={skin[0]} />
          <stop offset="0.55" stopColor={skin[1]} />
          <stop offset="1" stopColor={skin[2]} />
        </radialGradient>
        <linearGradient id={`${id}-shirt`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={shirt[0]} />
          <stop offset="1" stopColor={shirt[1]} />
        </linearGradient>
        {Object.entries(hair).map(([key, [lit, dark]]) =>
          key.startsWith(id) ? (
            <radialGradient key={key} id={key} cx="0.32" cy="0.2" r="0.9">
              <stop offset="0" stopColor={lit} />
              <stop offset="1" stopColor={dark} />
            </radialGradient>
          ) : null,
        )}
      </defs>
      {behind}
      <path d="M50 84h20v22a10 10 0 0 1-20 0Z" fill={skin[2]} />
      <path d="M6 134c0-22 16-32 42-33 4 7 20 7 24 0 26 1 42 11 42 33Z" fill={`url(#${id}-shirt)`} />
      <circle cx="38.5" cy="68" r="5.5" fill={skin[2]} />
      <circle cx="81.5" cy="68" r="5.5" fill={skin[1]} />
      <rect x="39" y="37" width="42" height="58" rx="21" fill={`url(#${id}-skin)`} />
      <g fill="#ff5a5a" opacity="0.22">
        <circle cx="46.5" cy="76" r="4.2" />
        <circle cx="73.5" cy="76" r="4.2" />
      </g>
      <g fill="#1d1418">
        <ellipse cx="50.5" cy="66.5" rx="2.5" ry="3.1" />
        <ellipse cx="69.5" cy="66.5" rx="2.5" ry="3.1" />
      </g>
      <g fill="#fff">
        <circle cx="51.4" cy="65.3" r="0.9" />
        <circle cx="70.4" cy="65.3" r="0.9" />
      </g>
      <ellipse cx="60" cy="73" rx="3.6" ry="3" fill={skin[0]} />
      <path d="M53.5 81.5c3 4 10 4 13 0" fill="none" stroke={lips} strokeWidth="2.4" strokeLinecap="round" />
      {over}
    </svg>
  );
}

const cards = people.map((person) => ({
  href: "#clothesline-cards",
  front: (
    <span className={`flex h-full flex-col p-[1.5cqw] ${person.card}`}>
      <span className={`relative block min-h-0 flex-1 overflow-hidden rounded-[2.1cqw] ${person.wall}`}>
        <Portrait {...person} />
      </span>
      <span className="block px-[0.9cqw] pt-[1.7cqw] pb-[0.7cqw]">
        <span className="block text-[5.1cqw] leading-none font-semibold tracking-[-0.045em]">{person.name}</span>
        <span className="mt-[0.7cqw] block whitespace-nowrap text-[max(12px,2.9cqw)] leading-tight tracking-[-0.03em] opacity-75">
          {person.does}
        </span>
      </span>
    </span>
  ),
  back: (
    <span className={`flex h-full flex-col justify-between px-[2.5cqw] pt-[8.5cqw] pb-[2.5cqw] ${person.back}`}>
      <span className="block text-[max(12px,4.7cqw)] leading-[1.04] font-semibold tracking-[-0.04em]">
        {person.says}
      </span>
      <span className="flex items-center justify-between text-[max(12px,2.9cqw)] font-medium tracking-[-0.01em]">
        Say hi
        <svg viewBox="0 0 24 24" aria-hidden className="block w-[max(14px,5.2cqw)] shrink-0">
          <circle cx="12" cy="12" r="12" fill="currentColor" />
          <path d="M8.5 15.5l7-7M9.8 8.5h5.7v5.7" fill="none" stroke="#1d1418" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </span>
  ),
}));

/** The people behind the work, for the team section of a small studio or shop. */
export default function Preview() {
  return (
    <ClotheslineCards
      cards={cards}
      cardClassName="aspect-[5/7.5] w-[91%] rounded-[3.4cqw]"
      lineClassName="h-[1.5px] bg-[#6d6a63] dark:bg-[#8b8880]"
      className="w-full max-w-[492px]"
    />
  );
}
