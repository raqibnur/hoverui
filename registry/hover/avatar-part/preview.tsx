import { AvatarPart } from "./avatar-part";

/** Drawn here so nothing has to load and nobody is real. Swap each one for an `<img>`. */
const crew: [string, string, string, string, string, React.ReactNode][] = [
  ["Ines", "#ffc64d", "#a86a43", "#2b1d16", "#e2563b", <path key="h" d="M12 34c-4-18 6-26 20-26s24 8 20 26c-3-9-9-13-20-13s-17 4-20 13Z" />],
  ["Tomas", "#7ccdbd", "#f3cba6", "#bd5428", "#fff6e6", <path key="h" d="M14 27c0-13 8-19 18-19s20 5 19 17c-8 1-14-2-18-6-4 5-11 8-19 8Z" />],
  ["Amara", "#ff7f5c", "#6b412c", "#1b1310", "#ffd27a", <path key="h" d="M14 30a18 18 0 1 1 36 0c-2-8-7-12-18-12s-16 4-18 12Z" />],
  ["Jun", "#6f9bea", "#eec39b", "#1f1d24", "#26345c", <path key="h" d="M13 40V25C13 13 21 8 32 8s19 5 19 17v15h-5V26H18v14Z" />],
  ["Noor", "#e5d3f5", "#cc9468", "#5a3f9c", "#5a3f9c", <path key="h" d="M10 64V28C10 14 19 6 32 6s22 8 22 22v36H44V30c0-7-5-11-12-11s-12 4-12 11v34Z" />],
  ["Pavel", "#a5d86e", "#f5d6bb", "#e4dfd8", "#2f5c46", <path key="h" d="M15 26c-1-12 7-17 17-17s18 5 17 17l-5-8H20Zm4 13h5c3-2 13-2 16 0h5c0 10-6 15-13 15s-13-5-13-15Z" />],
];

export default function Preview() {
  return (
    <div className="@container w-full max-w-[380px]">
      <div className="flex min-h-[208px] w-full flex-col items-center justify-center gap-6 rounded-[28px] bg-white px-4 py-8 font-sans text-[#221f2e]">
        <AvatarPart aria-labelledby="in-the-studio" className="flex justify-center">
          {crew.map(([name, ground, skin, hair, shirt, style], i) => (
            <li key={name} className={i > 0 ? "-ml-4 @[350px]:-ml-[18px]" : undefined}>
              <a
                href="#avatar-part"
                aria-label={name}
                className="block size-11 overflow-hidden rounded-full ring-[3px] ring-white [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-[#5a3f9c] @[280px]:size-[52px] @[350px]:size-16"
              >
                <svg viewBox="0 0 64 64" className="block size-full" aria-hidden>
                  <rect width="64" height="64" fill={ground} />
                  <path d="M8 64c2-13 11-17 24-17s22 4 24 17Z" fill={shirt} />
                  <path d="M26 40h12v9a6 6 0 0 1-12 0Z" fill={skin} />
                  <path d="M26 43c4 4 8 4 12 0v3c-4 3-8 3-12 0Z" fill="#000" opacity="0.12" />
                  <ellipse cx="32" cy="30" rx="13" ry="15" fill={skin} />
                  <g fill={hair}>{style}</g>
                  <g fill="#e2563b" opacity="0.28">
                    <circle cx="24" cy="35" r="2.6" />
                    <circle cx="40" cy="35" r="2.6" />
                  </g>
                  <g fill="#1d1714">
                    <circle cx="27" cy="30.5" r="1.7" />
                    <circle cx="37" cy="30.5" r="1.7" />
                  </g>
                  <path d="M28 37c2 2.5 6 2.5 8 0" fill="none" stroke={name === "Amara" ? "#fff" : "#1d1714"} strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </a>
            </li>
          ))}
        </AvatarPart>
        <p id="in-the-studio" className="text-[28px] font-semibold tracking-[-0.04em]">In the studio</p>
      </div>
    </div>
  );
}
