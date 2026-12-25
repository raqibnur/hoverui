import { Board } from "@/components/hero/board";
import { keyGlyphs } from "@/components/hero/key-glyphs";
import { TailwindLogotype } from "@/components/hero/tailwind-logotype";
import { effects, effectsInGroup, groups } from "@/lib/registry";
import { RelayArrowButton } from "@/registry/hover/relay-arrow-button/relay-arrow-button";
import { StaggerText } from "@/registry/hover/stagger-text/stagger-text";

/** In the gallery's own order, so neighbours on the board are neighbours on the page. */
const keys = groups.flatMap(({ id, label }) =>
  effectsInGroup(id).map(({ slug, title }) => ({
    slug,
    title,
    group: label,
    glyph: keyGlyphs[slug],
    initials: title.split(" ").map((word) => word[0]).join("").slice(0, 2),
  })),
);

/**
 * The hero: what this is on the left, all of it on the right. The board is the registry, one
 * key per effect, and it does the thing the site is named after (docs/DESIGN.md § The hero).
 */
export function Hero() {
  return (
    <section className="pb-12 pt-10 sm:pt-12 lg:pb-14 lg:pt-4">
      <div className="grid items-center gap-y-10 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-x-2">
        <div className="relative z-10">
          {/*
           * The first word of the H1 IS the shipped stagger-text effect. "Tailwind" is the
           * lockup: the particle mark sized in em so it tracks the type, then the word itself.
           * nowrap keeps the mark from being stranded at the end of a line.
           */}
          <h1 className="text-balance font-display text-[clamp(2.75rem,13vw,4rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-[var(--ink)] lg:text-[clamp(3.5rem,5.4vw,4.25rem)]">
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

          <p className="mt-6 max-w-[26rem] text-pretty text-lg leading-relaxed text-[var(--mid)]">
            Every key is a working effect. Point at one to lift it, open it to try it, and add
            it to your project as a single file.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <RelayArrowButton
              as="a"
              href="#gallery"
              direction="right"
              className="h-12 rounded-full bg-[var(--ink)] pl-6 pr-5 text-[15px] font-medium text-[var(--paper)] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
            >
              Browse all {effects.length}
            </RelayArrowButton>
            <p className="font-mono text-xs leading-relaxed text-[var(--mid)]">
              No dependencies.
              <br />
              For landing pages, not dashboards.
            </p>
          </div>
        </div>

        <div className="-mx-5 sm:mx-0 lg:-mr-10">
          <Board keys={keys} />
        </div>
      </div>
    </section>
  );
}
