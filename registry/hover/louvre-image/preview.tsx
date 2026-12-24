import { LouvreImage } from "./louvre-image";

/**
 * The same valley in July and in January. One drawing in two sets of colours, so every slat
 * lines up with its neighbours part of the way through a turn.
 */
const july = {
  sky: "#f3c987", sun: "#fff3d6", far: "#7fa08a", cap: "#7fa08a", mid: "#4f7f5c", near: "#2f5b41",
  tree: "#1f4432", snow: "#1f4432", lake: "#5fa5a8", wall: "#c9573a", roof: "#5b2f23", light: "#f3c987",
};
const january: typeof july = {
  sky: "#33476b", sun: "#e9edf2", far: "#8294b3", cap: "#f4f6f9", mid: "#c3cfdf", near: "#eef2f6",
  tree: "#33476b", snow: "#f4f6f9", lake: "#a9bdd3", wall: "#c9573a", roof: "#f4f6f9", light: "#ffd877",
};

function Valley({ c, label }: { c: typeof july; label: string }) {
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <rect width="400" height="250" fill={c.sky} />
      <circle cx="312" cy="58" r="22" fill={c.sun} />
      <path d="M-10 170 70 62l44 56 58-84 78 104 44-48 116 90v60H-10Z" fill={c.far} />
      <path d="m70 62 24 31-14 9-10-8-14 10-9-11Zm102-28 30 40-15 12-14-9-17 14-13-15Z" fill={c.cap} />
      <path d="M-10 172c60-34 120-30 190-8s150 10 230-22v110H-10Z" fill={c.mid} />
      <path d="M150 192c50-12 130-12 190 2-40 14-140 18-190-2Z" fill={c.lake} />
      <path d="M-10 210c80-30 150-10 220 2s130 4 200-14v60H-10Z" fill={c.near} />
      <path d="M84 176h44v32H84Z" fill={c.wall} />
      <path d="m78 178 28-24 28 24Z" fill={c.roof} />
      <path d="M100 188h12v12h-12Z" fill={c.light} />
      {[[36, 214, 1], [58, 222, 0.8], [282, 218, 1.1], [306, 226, 0.85], [352, 214, 1.25]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0-54 14-26H8l12 24H-20L-8-26h-6Z" fill={c.tree} />
          <path d="M0-54 9-36 3-39-1-34-9-37Z" fill={c.snow} />
        </g>
      ))}
    </svg>
  );
}

export default function Preview(settings: { slats?: number }) {
  return (
    <figure className="w-full max-w-[400px]">
      <LouvreImage
        {...settings}
        as="a"
        href="#louvre-image"
        className="aspect-[8/5] rounded-md focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
        gapClassName="bg-[#24344f]"
        front={<Valley c={july} label="The valley in July" />}
        back={<Valley c={january} label="The valley in January" />}
      />
      <figcaption className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        <span>The valley house</span>
        <span>July, January</span>
      </figcaption>
    </figure>
  );
}
