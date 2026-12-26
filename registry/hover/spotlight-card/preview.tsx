import { SpotlightCard } from "./spotlight-card";

/**
 * A lamp on a shop's page. The card's light is the lamp's light: `--hui-on` is the card's own
 * switch, 0 at rest and 1 while it is lit, so the bulb and the beam come up with it.
 */
export default function Preview() {
  const lit = "[transition:opacity_var(--hui-fade)_ease]";

  return (
    <SpotlightCard
      glowColor="#ffb45e"
      size={420}
      className="w-full max-w-[360px] rounded-[28px] bg-[linear-gradient(#26262b,#17171a)] font-sans text-[#f6f1ea]"
    >
      <svg viewBox="0 14 380 196" aria-hidden className="block w-full">
        <defs>
          <linearGradient id="spotlight-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffc987" stopOpacity="0.62" />
            <stop offset="1" stopColor="#ffb45e" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="spotlight-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7a2f1c" />
            <stop offset="0.35" stopColor="#e2694a" />
            <stop offset="1" stopColor="#6b2616" />
          </linearGradient>
          <radialGradient id="spotlight-bulb">
            <stop offset="0" stopColor="#fff3dc" stopOpacity="0.95" />
            <stop offset="0.3" stopColor="#ffcf8f" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffb45e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className={lit} style={{ opacity: "calc(0.22 + 0.78 * var(--hui-on))" }}>
          <path d="M136 102h108l92 108H44Z" fill="url(#spotlight-beam)" />
        </g>
        <path d="M190 0v46" stroke="#4b4b52" strokeWidth="3" />
        <rect x="180" y="40" width="20" height="14" rx="4" fill="#c9a26a" />
        <ellipse cx="190" cy="102" rx="54" ry="7" fill="#3a1810" />
        <g className={lit} style={{ opacity: "calc(0.3 + 0.7 * var(--hui-on))" }}>
          <ellipse cx="190" cy="102" rx="46" ry="5" fill="#ffe2b4" />
          <circle cx="190" cy="106" r="42" fill="url(#spotlight-bulb)" />
        </g>
        <path d="M136 102c0-32 24-50 54-50s54 18 54 50c-12-5-96-5-108 0Z" fill="url(#spotlight-shade)" />
        <path d="M150 88c3-16 14-26 28-29" fill="none" stroke="#ffd9c8" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
      </svg>

      <div className="flex items-center justify-between gap-4 p-5 pt-0">
        <p>
          <span className="block text-2xl font-semibold tracking-[-0.03em]">Ember</span>
          <span className="block text-[17px] text-[#b3aca3] tabular-nums">$180</span>
        </p>
        <a
          href="#spotlight-card"
          className={[
            "flex h-12 select-none items-center whitespace-nowrap rounded-full bg-[linear-gradient(#fffaf2,#e9dfd1)] px-6 text-[17px] font-semibold text-[#2a1a10]",
            "shadow-[inset_0_2px_2px_#fff,inset_0_-4px_7px_rgb(120_80_40/0.22)]",
            "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb45e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#17171a]",
          ].join(" ")}
        >
          Buy it
        </a>
      </div>
    </SpotlightCard>
  );
}
