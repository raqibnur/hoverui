"use client";

import * as React from "react";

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

/** What of the sheet is shown: trimmed at the sides and top so the letters stand close, as a word. */
const SHEET = "22 22 256 378";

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
    <svg viewBox={SHEET} aria-hidden className="block size-full">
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
    <svg viewBox={SHEET} aria-hidden className="block size-full">
      <rect width="300" height="400" fill="var(--paper)" />
      <path d={shapes.V} fill="var(--ink)" />
      {level ? (
        <svg y={356 - level} width="300" height={level} viewBox={`0 ${356 - level} 300 ${level}`}>
          <path d={shapes.V} fill="var(--brand)" />
        </svg>
      ) : null}
    </svg>
  );
}

/**
 * Every sheet is the colour of the ground it stands on and has no edge, so at rest there is only
 * the word. What the effect does to the sheet is the first anyone sees of it.
 */
const sheet =
  "size-full rounded-lg focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]";

/** Read up the edge of the sheet under the cover, on whichever side it opens. */
function Edge({ right }: { right?: boolean }) {
  return (
    <span
      className={`hidden font-mono text-[13px] uppercase leading-none sm:block tracking-[0.2em] [writing-mode:vertical-rl] ${right ? "" : "rotate-180"}`}
    >
      Come in
    </span>
  );
}

const letters: {
  slug: string;
  label: string;
  render: (link: { href: string; "aria-label": string }, small: boolean) => React.ReactNode;
}[] = [
  {
    slug: "hinge-card",
    label: "H",
    render: (link) => (
      <HingeCard
        as="a"
        {...link}
        angle={38}
        className={sheet}
        coverClassName="bg-[var(--paper)]"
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
    slug: "analyzer-card",
    label: "O",
    render: (link, small) => (
      <LensCard
        as="a"
        {...link}
        radius={small ? 38 : 130}
        // It waits well past the edge, so the O is whole at rest.
        home={{ x: 2.6, y: 0.5 }}
        className={`${sheet} bg-[var(--paper)]`}
        under={<Glyph letter="O" sheet="var(--brand)" ink="var(--on-brand)" />}
      >
        <Glyph letter="O" sheet="var(--paper)" />
      </LensCard>
    ),
  },
  {
    slug: "scrub-image",
    label: "V",
    render: (link) => (
      <ScrubImage as="a" {...link} className={sheet}>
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
        className={sheet}
        front={<Glyph letter="E" sheet="var(--paper)" />}
        back={<Glyph letter="E" sheet="var(--brand)" ink="var(--on-brand)" />}
      />
    ),
  },
  {
    slug: "peel-button",
    label: "R",
    render: (link, small) => (
      <PeelButton
        as="a"
        {...link}
        size={small ? 34 : 110}
        faceClassName="bg-[var(--paper)]"
        backClassName="bg-[#cfc9bd]"
        underClassName="bg-[var(--brand)]"
        className={sheet}
      >
        <span className="block h-[100cqh] w-[100cqw]">
          <Glyph letter="R" />
        </span>
      </PeelButton>
    ),
  },
];

const PHONE = "(max-width: 639px)";
const watchPhone = (changed: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/**
 * Five letters, five shipped effects, each linking to its own tile. Always one row, so it is
 * always one word. The name of the effect comes up over the letter being pointed at. On a phone
 * the letters are about 70px wide, so the peel and the lens are cut down to match.
 */
export function HoverLetters() {
  const small = React.useSyncExternalStore(
    watchPhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  return (
    <ul className="grid grid-cols-5">
      {letters.map(({ slug, label, render }) => {
        const title = getEffect(slug)?.title ?? slug;
        return (
          <li key={slug} className="group/letter relative min-w-0 hover:z-10 focus-within:z-10">
            <p
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-full z-10 hidden pb-2 text-center font-mono text-xs text-[var(--charge)] opacity-0 [transition:opacity_200ms_ease] group-focus-within/letter:opacity-100 sm:block pointer-fine:group-hover/letter:opacity-100"
            >
              {title}
            </p>
            <div className="aspect-[256/378] [container-type:size]">
              {render({ href: `/#${slug}`, "aria-label": `${label}: ${title}` }, small)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
