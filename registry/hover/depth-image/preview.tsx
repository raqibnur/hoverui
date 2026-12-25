import { DepthImage } from "./depth-image";

/** A heron at dusk, cut from paper in five sheets. The bird holds still and the rest turns on it. */
const sheet = { viewBox: "0 0 400 260", preserveAspectRatio: "xMidYMid slice" } as const;

const sky = (
  <svg {...sheet} aria-hidden>
    <defs>
      <linearGradient id="depth-sky" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#34476b" />
        <stop offset=".45" stopColor="#c9736a" />
        <stop offset=".7" stopColor="#f6b978" />
      </linearGradient>
    </defs>
    <rect width="400" height="260" fill="url(#depth-sky)" />
    <circle cx="262" cy="112" r="44" fill="#ffe2ae" />
    <path d="M40 58h96M70 68h110M250 44h84M290 53h70" stroke="#e79b7f" strokeWidth="4" strokeLinecap="round" opacity=".55" />
  </svg>
);

const hills = (
  <svg {...sheet} aria-hidden>
    <path d="M-10 158C40 128 84 126 128 146S208 150 252 136s88-22 160 10v124H-10Z" fill="#8d5468" />
    <path d="M-10 172c40-14 70-10 104-4s60-8 92-6 70 10 110 2 70-10 116-2v108H-10Z" fill="#5d3f5b" />
    <path d="M22 168v-22l6-10 6 10v22ZM42 168v-15l5-9 5 9v15ZM330 164v-26l7-12 7 12v26ZM350 165v-17l5-9 6 9v17ZM366 166v-24l6-10 6 10v24Z" fill="#5d3f5b" />
  </svg>
);

const water = (
  <svg {...sheet} aria-hidden>
    <path d="M-10 182h420v88H-10Z" fill="#d58a72" />
    <path d="M-10 182h420v12c-90 8-120-4-210 2s-140 4-210-2Z" fill="#8a5168" />
    <path d="M232 200h62M222 210h84M238 220h54M246 230h36" stroke="#ffe2ae" strokeWidth="5" strokeLinecap="round" />
    <path d="M30 214h70M60 226h90M330 212h50M300 240h80" stroke="#b56b69" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

const heron = (
  <svg {...sheet} role="img" aria-label="A heron standing in the shallows at dusk">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M182 176v54M196 176l-2 26 7 28" stroke="#2a2233" strokeWidth="3.5" />
      <path d="M172 231h20M192 231h20" stroke="#ffe2ae" strokeWidth="2.5" opacity=".7" />
      <path d="M170 144C146 130 172 106 156 90" stroke="#dfe3e4" strokeWidth="12" />
      <path d="M165 136C152 126 168 108 158 96" stroke="#2a2233" strokeWidth="2" strokeDasharray="4 5" />
    </g>
    <path d="M160 152c4-20 32-26 56-10 16 10 28 26 36 46-18-6-30-8-46-8-26 0-50-6-46-28Z" fill="#5c7187" />
    <path d="M178 146c20-6 40 4 52 20 6 8 14 16 22 22-20-4-34-6-46-12-14-6-26-18-28-30Z" fill="#34445a" />
    <path d="M143 82c4-9 20-10 24 0 2 8-6 14-14 13-6-1-12-6-10-13Z" fill="#dfe3e4" />
    <path d="M148 78c10-8 22-6 34 6-12-2-20-2-28 0Z" fill="#2a2233" />
    <path d="M145 82l-40 8 40 2Z" fill="#e8a03c" />
    <circle cx="151" cy="84" r="1.8" fill="#2a2233" />
  </svg>
);

const reeds = (
  <svg {...sheet} aria-hidden fill="none" stroke="#1d1826" strokeWidth="5" strokeLinecap="round">
    <path d="M14 280C18 210 10 170 30 112M34 280c0-60 10-90 4-140M58 280c-4-50 8-80 26-112M2 280c0-40-6-70-14-96M82 280c0-30 8-46 20-60" />
    <path d="M372 280c-4-70 4-120-12-176M352 280c2-50-6-84-22-116M392 280c0-50 2-80-6-108M342 280c0-30-8-50-22-68M320 280c0-16-4-26-10-36" />
    <path d="M30 112v-26M360 104V78M38 140v-20" strokeWidth="12" />
    <path d="M-20 262c60-16 100-4 140 2s150-10 180-4 80-12 130-2v30H-20Z" fill="#1d1826" stroke="none" />
  </svg>
);

export default function Preview(settings: { shift?: number }) {
  return (
    <DepthImage
      {...settings}
      as="a"
      href="#depth-image"
      layers={[sky, hills, water, heron, reeds]}
      pivot={3}
      className="aspect-[20/13] w-full max-w-[380px] rounded-xl focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
    />
  );
}
