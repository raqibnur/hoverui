import { RevealCard } from "./reveal-card";

/** A can with a pear on it. Drawn so nothing has to load: use a photo of your own work. */
function Can({ x, y, body, ink }: { x: number; y: number; body: string; ink: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="50" cy="176" rx="62" ry="9" fill="#d9486c" opacity="0.5" />
      <path d="M12 12h76l8 12v138l-8 14H12l-8-14V24Z" fill={body} />
      <path d="M12 12h76l8 12H4ZM4 162h92l-8 14H12Z" fill="#dfe3e6" />
      <path d="M12 12h76v-5H12Z" fill="#aeb6bc" />
      <path d="M50 44c10 0 12 9 14 19 3 13 15 19 15 33 0 15-13 21-29 21s-29-6-29-21c0-14 12-20 15-33 2-10 4-19 14-19Z" fill={ink} />
      <path d="M50 45c0-7 2-11 6-15" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <text x="50" y="147" textAnchor="middle" fill={ink} className="font-sans text-[25px] font-bold tracking-[-0.05em]">
        pera
      </text>
      <path d="M4 24h12v138H4Z" fill="#fff" opacity="0.22" />
      <path d="M82 24h14v138H82Z" fill="#000" opacity="0.14" />
    </g>
  );
}

/**
 * One project in a portfolio. Its name is on the can. With a mouse the kind of work and the link
 * arrive on hover, and on touch they are already there.
 */
export default function Preview() {
  return (
    <RevealCard
      saturation={0.65}
      className="w-full max-w-[340px] bg-[#fffaf5] p-2.5 font-sans text-[#2b0f18]"
      caption={
        <a
          href="#reveal-card"
          className="flex h-[62px] select-none items-center justify-between px-6 [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c4274f]"
        >
          <span>
            <span className="block text-[19px] font-semibold leading-tight tracking-[-0.03em]">Pera soda</span>
            <span className="block text-[15px] leading-tight text-[#7a4a58]">Name and packaging</span>
          </span>
          <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      }
    >
      <svg viewBox="0 0 340 300" preserveAspectRatio="xMidYMid slice" aria-hidden className="block h-[284px] w-full">
        <path d="M0 0h340v300H0Z" fill="#ff9fb4" />
        <path d="M0 212h340v88H0Z" fill="#f7738f" />
        <Can x={170} y={42} body="#ffd447" ink="#1d6b48" />
        <Can x={82} y={74} body="#1d6b48" ink="#ffd447" />
      </svg>
    </RevealCard>
  );
}
