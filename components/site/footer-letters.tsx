import { getEffect } from "@/lib/registry";
import { HingeCard } from "@/registry/hover/hinge-card/hinge-card";
import { LensCard } from "@/registry/hover/lens-card/lens-card";
import { LouvreImage } from "@/registry/hover/louvre-image/louvre-image";
import { PeelButton } from "@/registry/hover/peel-button/peel-button";
import { ScrubImage } from "@/registry/hover/scrub-image/scrub-image";

/**
 * The word HOVER, cut in one block alphabet on a 300x400 sheet. Every letter is 212 wide, 312
 * tall and 72 thick, so five different effects still read as one word.
 */
const shapes = {
  H: "M44 44H116V160H184V44H256V356H184V232H116V356H44Z",
  O: "M150 44C216 44 256 88 256 150V250C256 312 216 356 150 356S44 312 44 250V150C44 88 84 44 150 44ZM150 114C128 114 116 128 116 154V246C116 272 128 286 150 286S184 272 184 246V154C184 128 172 114 150 114Z",
  V: "M36 44H112L150 232L188 44H264L192 356H108Z",
  E: "M44 44H256V112H116V164H232V232H116V288H256V356H44Z",
  R: "M44 44H166C226 44 258 80 258 140C258 182 242 212 212 226L262 356H184L142 238H116V356H44ZM116 110V174H154C176 174 186 162 186 142C186 121 176 110 154 110Z",
} as const;

type Letter = keyof typeof shapes;

function Glyph({
  letter,
  sheet,
  ink = "var(--ink)",
}: {
  letter: Letter;
  /** The colour behind the letter. Leave it out for the letter alone. */
  sheet?: string;
  ink?: string;
}) {
  return (
    <svg viewBox="0 0 300 400" aria-hidden className="block size-full">
      {sheet ? <rect width="300" height="400" fill={sheet} /> : null}
      <path d={shapes[letter]} fill={ink} fillRule="evenodd" />
    </svg>
  );
}

/** How full the V is in each frame of its scrub, from the foot up, on the sheet's own scale. */
const glass = Array.from({ length: 17 }, (_, i) => Math.round((i * 312) / 16));

/** The V as a glass, filled to a level. The liquid is the letter's shape, cut off at its surface. */
function Glass({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 300 400" aria-hidden className="block size-full">
      <rect width="300" height="400" fill="var(--surface)" />
      <path d={shapes.V} fill="var(--ink)" />
      {level ? (
        <svg y={356 - level} width="300" height={level} viewBox={`0 ${356 - level} 300 ${level}`}>
          <path d={shapes.V} fill="var(--brand)" />
        </svg>
      ) : null}
    </svg>
  );
}

const panel =
  "size-full rounded-2xl border border-[var(--rule)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]";

/** Read up the edge of the sheet under the cover, on whichever side it opens. */
function Edge({ right }: { right?: boolean }) {
  return (
    <span
      className={`font-mono text-[11px] uppercase leading-none tracking-[0.2em] [writing-mode:vertical-rl] ${right ? "" : "rotate-180"}`}
    >
      Come in
    </span>
  );
}

const letters: { slug: string; label: string; render: (props: { href: string; "aria-label": string }) => React.ReactNode }[] = [
  {
    slug: "hinge-card",
    label: "H",
    render: (link) => (
      <HingeCard
        as="a"
        {...link}
        angle={38}
        className="size-full rounded-2xl focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]"
        coverClassName="border border-[var(--rule)] bg-[var(--surface)]"
        insideClassName="bg-[var(--brand)] p-3 text-[var(--on-brand)]"
        inside={
          <span className="flex h-full items-end justify-between">
            <Edge />
            <Edge right />
          </span>
        }
      >
        <Glyph letter="H" />
      </HingeCard>
    ),
  },
  {
    slug: "lens-card",
    label: "O",
    render: (link) => (
      <LensCard
        as="a"
        {...link}
        radius={92}
        // It waits past the edge, so the O is whole at rest and the page has no colour on it.
        home={{ x: 1.6, y: 0.5 }}
        className={`${panel} bg-[var(--surface)]`}
        under={
          <Glyph letter="O" sheet="var(--brand)" ink="var(--on-brand)" />
        }
      >
        <Glyph letter="O" sheet="var(--surface)" />
      </LensCard>
    ),
  },
  {
    slug: "scrub-image",
    label: "V",
    render: (link) => (
      <ScrubImage as="a" {...link} className={panel}>
        {glass.map((level) => (
          <Glass key={level} level={level} />
        ))}
      </ScrubImage>
    ),
  },
  {
    slug: "louvre-image",
    label: "E",
    render: (link) => (
      <LouvreImage
        as="a"
        {...link}
        slats={5}
        gapClassName="bg-[var(--rule)]"
        className={panel}
        front={<Glyph letter="E" sheet="var(--surface)" />}
        back={<Glyph letter="E" sheet="var(--brand)" ink="var(--on-brand)" />}
      />
    ),
  },
  {
    slug: "peel-button",
    label: "R",
    render: (link) => (
      <PeelButton
        as="a"
        {...link}
        size={96}
        faceClassName="bg-[var(--surface)]"
        backClassName="bg-[#cfc9bd]"
        underClassName="bg-[var(--brand)]"
        className={panel}
      >
        <span className="block h-[100cqh] w-[100cqw]">
          <Glyph letter="R" />
        </span>
      </PeelButton>
    ),
  },
];

/**
 * Five letters, five shipped effects, each linking to its own tile. One row from `sm`; on a
 * phone two over three, so every letter is still big enough to put a finger on. The names sit
 * above the panels, because the feet of them are in the grass (components/site/grass.tsx).
 */
export function HoverLetters() {
  return (
    <ul className="grid grid-cols-6 gap-x-2 gap-y-3 sm:grid-cols-5 sm:gap-x-2.5">
      {letters.map(({ slug, label, render }, i) => {
        const title = getEffect(slug)?.title ?? slug;
        return (
          <li key={slug} className={`group/letter relative hover:z-10 ${i < 2 ? "col-span-3" : "col-span-2"} sm:col-span-1`}>
            <p
              aria-hidden
              className="mb-2.5 truncate font-mono text-[11px] text-[var(--mid)] [transition:color_200ms_ease] group-focus-within/letter:text-[var(--charge)] pointer-fine:group-hover/letter:text-[var(--charge)]"
            >
              {title}
            </p>
            <div className="aspect-[3/4] [container-type:size]">
              {render({ href: `#${slug}`, "aria-label": `${label}: ${title}` })}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
