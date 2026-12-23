"use client";

import { RegisterPrint } from "./register-print";

/**
 * A three-colour still life. Flat shapes in mixed colours, because every one of them is built
 * from more than one ink and comes apart when the plates do. The marks in the corners are
 * the printer's own: black only when all three plates agree.
 */
function StillLife() {
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="250" fill="#fff" />
      <rect x="28" y="28" width="344" height="194" fill="#f6c9b4" />
      <rect x="28" y="158" width="344" height="64" fill="#2f5d62" />
      <path d="M96 176 C70 150 78 116 98 104 V74 H132 V104 C152 116 160 150 134 176Z" fill="#33548c" />
      <path d="M115 74 C112 52 98 44 84 42 C88 60 98 70 115 74Z" fill="#4d7c3a" />
      <path d="M115 74 C118 46 134 38 152 40 C146 60 134 70 115 74Z" fill="#6f9a3c" />
      <circle cx="206" cy="152" r="32" fill="#e8762c" />
      <circle cx="262" cy="160" r="28" fill="#f0a02f" />
      <path d="M206 120 C212 108 222 106 230 108 C226 118 218 122 206 120Z" fill="#4d7c3a" />
      <path
        d="M318 100 C330 100 332 118 336 130 C348 148 346 184 318 184 C290 184 288 148 300 130 C304 118 306 100 318 100Z"
        fill="#a9b43a"
      />
      <path d="M318 102 C317 92 321 86 326 82" fill="none" stroke="#4a3326" strokeWidth="3" />
      <g fill="none" stroke="#000" strokeWidth="1">
        {[[14, 14], [386, 14], [14, 236], [386, 236]].map(([x, y]) => (
          <path
            key={`${x}-${y}`}
            d={`M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`}
          />
        ))}
      </g>
    </svg>
  );
}

export default function Preview() {
  return (
    <figure className="w-full max-w-[400px]">
      <RegisterPrint
        as="a"
        href="#register-print"
        aria-label="Still life with pear, a three-colour print"
        className="aspect-[8/5] rounded-md border border-[var(--rule)] p-2 focus-visible:ring-[var(--charge)]"
      >
        <StillLife />
      </RegisterPrint>
      <figcaption className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        <span>Still life with pear</span>
        <span>Three plates</span>
      </figcaption>
    </figure>
  );
}
