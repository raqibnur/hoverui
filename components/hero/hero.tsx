import * as React from "react";

import { TailwindLogotype } from "@/components/hero/tailwind-logotype";
import { effects } from "@/lib/registry";
import { BracketLink } from "@/registry/hover/bracket-link/bracket-link";
import { DrawUnderline } from "@/registry/hover/draw-underline/draw-underline";
import { SagText } from "@/registry/hover/sag-text/sag-text";
import { SlideMarqueeLink } from "@/registry/hover/slide-marquee-link/slide-marquee-link";
import { StaggerText } from "@/registry/hover/stagger-text/stagger-text";

const performer = [
  "rounded-md text-[var(--ink)] [-webkit-tap-highlight-color:transparent]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]",
].join(" ");

/** A word in the pitch that does what it says, and links to the tile that ships it. */
function Performer({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <a
      href={`#${slug}`}
      className={`${performer} inline-block [touch-action:pan-y_pinch-zoom] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]`}
    >
      {children}
    </a>
  );
}

/**
 * The hero. Every element in it is shipped inventory or the stack the product targets — no
 * decorative filler (docs/DESIGN.md § The hero contains no decorative filler).
 *
 * Left-aligned on the same edge as the gallery headings: the headline across the full measure,
 * a hairline, then a pitch whose dark words perform the effects they name. The gallery is the
 * page's real content, so the hero stays short enough for the first tiles to show above the
 * fold on a laptop.
 */
export function Hero() {
  return (
    // Clipped at the page's own edge: a performer at the end of a line reaches past its box,
    // and on a narrow phone that would let the page scroll sideways.
    <section className="-mx-6 overflow-x-clip px-6 pb-14 pt-10 sm:pb-16 sm:pt-16">
      {/*
       * The first word of the H1 IS the shipped stagger-text effect, so a visitor triggers
       * the product by accident while reading the headline. The word is complete in the
       * server's HTML; its only script plays the wave once on touch.
       *
       * "Tailwind" is the lockup: the particle mark sized in em so it tracks the type, then
       * the word itself. nowrap keeps the mark from being stranded at the end of a line.
       */}
      <h1 className="text-balance font-display text-[clamp(2.75rem,15vw,4rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-[var(--ink)] sm:text-[clamp(4rem,10vw,7.6rem)]">
        <StaggerText>Hover</StaggerText> effects for React and{" "}
        <span className="whitespace-nowrap">
          <span
            aria-hidden
            className="mr-[0.1em] inline-block h-[0.7em] w-[1.15em] align-[-0.04em]"
          >
            <TailwindLogotype />
          </span>
          Tailwind.
        </span>
      </h1>

      <div className="mt-10 grid gap-8 border-t border-[var(--rule)] pt-8 sm:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:gap-14">
        <p className="font-display text-[1.625rem] font-medium leading-[1.3] tracking-[-0.025em] text-[var(--mid)] sm:text-[1.875rem]">
          Words that{" "}
          <Performer slug="sag-text">
            <SagText>sag</SagText>
          </Performer>{" "}
          and{" "}
          <Performer slug="slide-marquee-link">
            <SlideMarqueeLink>roll</SlideMarqueeLink>
          </Performer>
          . Links that{" "}
          <DrawUnderline
            as="a"
            href="#draw-underline"
            thickness={2}
            offset="0.08em"
            className={performer}
          >
            underline
          </DrawUnderline>{" "}
          themselves. Brackets that{" "}
          <Performer slug="bracket-link">
            <BracketLink activeClassName="text-[var(--charge)]" className="mx-[0.12em]">
              close in
            </BracketLink>
          </Performer>{" "}
          on you.
        </p>

        <div className="text-pretty text-base leading-relaxed text-[var(--mid)]">
          <p>
            {effects.length} effects, one file each, no dependencies. Add any of them with the
            shadcn CLI, and the code is yours.
          </p>
          <p className="mt-4 font-mono text-xs text-[var(--ink)]">
            Built for landing pages, not dashboards.
          </p>
        </div>
      </div>
    </section>
  );
}
