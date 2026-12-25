import { BreathePanels } from "./breathe-panels";

/** Fruit, because a round thing shows at once if anything squashes it. */
const box = { viewBox: "0 0 220 240", preserveAspectRatio: "xMidYMid slice", "aria-hidden": true } as const;

const panels = [
  {
    label: "Pear",
    detail: "With ginger",
    picture: (
      <svg {...box}>
        <rect width="220" height="240" fill="#4f6b2f" />
        <path d="M110 44c24 0 28 26 34 48 6 20 22 30 22 56 0 32-26 50-56 50s-56-18-56-50c0-26 16-36 22-56 6-22 10-48 34-48Z" fill="#d5d86a" />
        <path d="M84 158c0-20 12-28 18-46" fill="none" stroke="#eef0a8" strokeWidth="9" strokeLinecap="round" />
        <path d="M110 48c0-14 4-22 12-30" fill="none" stroke="#3a2a18" strokeWidth="6" strokeLinecap="round" />
        <path d="M118 34c14-14 32-12 44-4-14 12-30 14-44 4Z" fill="#8fae4b" />
      </svg>
    ),
  },
  {
    label: "Ruby",
    detail: "Pink grapefruit",
    picture: (
      <svg {...box}>
        <rect width="220" height="240" fill="#f2b25c" />
        <circle cx="110" cy="116" r="74" fill="#e2622b" />
        <circle cx="110" cy="116" r="65" fill="#f9dcae" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M110 108 93 66c-1-5 6-11 17-11s18 6 17 11Z" fill="#c5304a" transform={`rotate(${i * 45} 110 116)`} />
        ))}
      </svg>
    ),
  },
  {
    label: "Fig",
    detail: "With black pepper",
    picture: (
      <svg {...box}>
        <rect width="220" height="240" fill="#d9a3a0" />
        <path d="M110 34c8 22 14 30 36 48 20 16 28 34 26 56-4 34-30 56-62 56s-58-22-62-56c-2-22 6-40 26-56 22-18 28-26 36-48Z" fill="#46305c" />
        <path d="M110 70c8 14 20 24 32 36 26 28 10 74-32 74s-58-46-32-74c12-12 24-22 32-36Z" fill="#f3dcc4" />
        <ellipse cx="110" cy="138" rx="34" ry="32" fill="#c2455c" />
        <path d="M96 124h.1M110 118h.1M124 124h.1M90 138h.1M104 134h.1M118 134h.1M131 139h.1M97 151h.1M111 148h.1M124 152h.1M110 162h.1" stroke="#f7dfa5" strokeWidth="6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Yuzu",
    detail: "Sour, no sugar",
    picture: (
      <svg {...box}>
        <rect width="220" height="240" fill="#2f5d73" />
        <path d="M34 126c10-6 12-12 20-26 20-34 72-42 104-14 14 12 18 26 30 32-8 6-12 14-20 28-20 34-72 42-104 14-14-12-18-28-30-34Z" fill="#f6d23c" />
        <path d="M70 116c8-18 24-28 44-28" fill="none" stroke="#fdf0a4" strokeWidth="9" strokeLinecap="round" />
        <path d="M184 114c2-20 14-34 32-38 2 20-10 36-32 38Z" fill="#7fae5a" />
      </svg>
    ),
  },
].map((panel) => ({ ...panel, href: "#breathe-panels" }));

export default function Preview() {
  return (
    <BreathePanels
      panels={panels}
      aria-label="Sorbets"
      className="h-[220px] max-w-[440px]"
      labelClassName="px-2 pb-3 pt-10 text-[13px] font-medium leading-tight text-white [background:linear-gradient(to_top,rgb(0_0_0/0.68),transparent)] sm:px-3 sm:text-[15px] [&>span+span]:text-[12px] [&>span+span]:font-normal"
    />
  );
}
