import { CropImage } from "./crop-image";

/** A street at dusk with one thing in it worth finding. */
const rows = [18, 92, 166];
const columns = [26, 102, 178, 254, 330];
/** Which windows have a light on. The cat is in 1-3. */
const lit = new Set(["0-1", "1-3", "2-0", "2-4"]);

const facade = (
  <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A brick house front at dusk, with a cat in one window">
    <rect width="400" height="250" fill="#a5452f" />
    {Array.from({ length: 21 }, (_, i) => (
      <path key={i} d={`M${i % 2 ? -10 : 0} ${i * 12}h420`} stroke="#8d3725" strokeWidth="1.5" strokeDasharray="18 2" />
    ))}
    {rows.map((y, r) =>
      columns.map((x, c) => {
        const on = lit.has(`${r}-${c}`);
        return (
          <g key={`${r}-${c}`} transform={`translate(${x} ${y})`}>
            <path d="M-4-4h52v5H-4Z" fill="#e6d3b8" />
            <rect x="-2" width="48" height="56" fill="#e6d3b8" />
            <rect x="2" y="4" width="40" height="48" fill={on ? "#ffcf6b" : "#2c3550"} />
            {!on && <path d="M2 34 24 4h10L2 46Z" fill="#46527a" />}
            {on && <path d="M2 4h9c0 18-3 34-9 42Zm40 0h-9c0 18 3 34 9 42Z" fill="#f4e3c2" />}
            {r === 1 && c === 3 && (
              <g fill="#1d1a22">
                <path d="M13 52c-1-10 2-16 5-19-2-3-2-8-1-13l5 4h4l5-4c1 5 1 10-1 13 4 4 6 10 5 19Z" />
                <path d="M34 50c6 0 8-4 6-9" fill="none" stroke="#1d1a22" strokeWidth="3" strokeLinecap="round" />
                <circle cx="21" cy="29" r="1.4" fill="#ffcf6b" />
                <circle cx="27" cy="29" r="1.4" fill="#ffcf6b" />
              </g>
            )}
            <path d="M22 4v48M2 24h40" stroke="#e6d3b8" strokeWidth={r === 1 && c === 3 ? 0 : 2.5} />
            <path d="M-6 56h56v6H-6Z" fill="#cdb796" />
          </g>
        );
      }),
    )}
  </svg>
);

export default function Preview() {
  return (
    <figure className="w-full max-w-[400px]">
      <CropImage
        as="a"
        href="#crop-image"
        className="aspect-[8/5] rounded-md text-[var(--ink)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-8 focus-visible:ring-offset-[var(--paper)]"
        detail={{ x: 61, y: 33, width: 17, height: 30 }}
        markClassName="text-[var(--ink)]"
        picture={facade}
      >
        <span className="flex h-full w-[54%] flex-col justify-center gap-2">
          <span className="font-display text-[21px] sm:text-[26px] font-medium leading-none tracking-[-0.04em]">
            Second floor,
            <br />
            fourth along
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
            She has been there since noon
          </span>
        </span>
      </CropImage>
      <figcaption className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        <span>Harbour Street</span>
        <span>Dusk</span>
      </figcaption>
    </figure>
  );
}
