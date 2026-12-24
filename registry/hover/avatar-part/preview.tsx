import { AvatarPart } from "./avatar-part";

/**
 * A crew, drawn here so the tile fetches nothing and shows nobody real. The colours are
 * literal, standing in for photographs, so they look the same on both stages.
 */
const crew: [string, string, string, string, React.ReactNode][] = [
  ["Ines", "#e9b44c", "#8d5a3b", "#2b1d16", <path key="h" d="M12 34c-4-18 6-26 20-26s24 8 20 26c-3-9-9-13-20-13s-17 4-20 13Z" />],
  ["Tomas", "#7fa7a0", "#f0c9a4", "#b5502b", <path key="h" d="M14 27c0-13 8-19 18-19s20 5 19 17c-8 1-14-2-18-6-4 5-11 8-19 8Z" />],
  ["Amara", "#d9694a", "#5b3826", "#17110e", <circle key="h" cx="32" cy="19" r="17" />],
  ["Jun", "#5d7fb8", "#e8bb92", "#1b1a1f", <path key="h" d="M13 40V25C13 13 21 8 32 8s19 5 19 17v15h-5V26H18v14Z" />],
  ["Noor", "#cfc3ae", "#c78f64", "#3d5a4c", <path key="h" d="M10 64V28C10 14 19 6 32 6s22 8 22 22v36H44V30c0-7-5-11-12-11s-12 4-12 11v34Z" />],
  ["Pavel", "#9a86b8", "#f2d3b8", "#d8d3cc", <path key="h" d="M15 26c-1-12 7-17 17-17s18 5 17 17l-5-8H20Zm4 13h26c0 10-6 15-13 15s-13-5-13-15Z" />],
];

export default function Preview() {
  return (
    <div className="flex flex-col items-center gap-4">
      <AvatarPart className="flex">
        {crew.map(([name, ground, skin, hair, style], i) => (
          <li key={name} className={i > 0 ? "-ml-5" : undefined}>
            <a
              href="#avatar-part"
              aria-label={name}
              className="block size-14 overflow-hidden rounded-full ring-[3px] ring-[var(--paper)] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-[var(--charge)]"
            >
              <svg viewBox="0 0 64 64" className="block size-full" aria-hidden>
                <rect width="64" height="64" fill={ground} />
                <path d="M8 64c2-13 11-18 24-18s22 5 24 18Z" fill={hair} opacity="0.85" />
                <path d="M26 38h12v12a6 6 0 0 1-12 0Z" fill={skin} />
                <ellipse cx="32" cy="30" rx="13" ry="15" fill={skin} />
                <g fill={hair} style={name === "Amara" ? { clipPath: "inset(0 0 40px 0)" } : undefined}>
                  {style}
                </g>
                <g fill="#1d1714">
                  <circle cx="27" cy="31" r="1.5" />
                  <circle cx="37" cy="31" r="1.5" />
                </g>
              </svg>
            </a>
          </li>
        ))}
      </AvatarPart>
      <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        Six people, one studio
      </p>
    </div>
  );
}
