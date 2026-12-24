import { HoverLetters } from "@/components/site/footer-letters";
import { Grass } from "@/components/site/grass";
import { effects } from "@/lib/registry";
import { DrawUnderline } from "@/registry/hover/draw-underline/draw-underline";

const links = [
  { label: "GitHub", href: "https://github.com/raqibnur/hoverui" },
  { label: "All effects", href: "#gallery" },
  { label: "Back to top", href: "#top" },
];

/**
 * The end of the page, and a place of its own: a lawn, edge to edge, with the word HOVER standing
 * in it (docs/DESIGN.md § The footer). No bezel, no panels and not the gallery's
 * measure, so it does not read as one more tile.
 *
 * It stands on the page's own ground, in either theme. The ground fades in at the top, so the
 * charge field behind the gallery runs out softly instead of being cut off. It has to be solid
 * by the time it reaches the letters, because their sheets are the same colour.
 *
 * Every letter is a different shipped effect that links back up to its tile. The grass is
 * positioned against the footer and listens to it, so it answers while the pointer is on a
 * letter as well as between them. `pan-y` leaves vertical swipes to the page.
 */
export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(transparent,var(--paper)_9rem)] text-[var(--ink)] [touch-action:pan-y_pinch-zoom]">
      <div className="mx-auto w-full max-w-[1600px] px-4 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
        {/* 1.72% is how far the H stands in from the edge of its sheet, so the text starts with it. */}
        <div className="mb-14 grid gap-8 px-[1.72%] sm:mb-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <h2 className="font-display text-[clamp(1.5rem,7.9vw,3rem)] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-[clamp(3rem,5vw,4.5rem)]">
              That was all {effects.length}.
              <br />
              Now touch some grass.
            </h2>
            <p className="mt-4 text-[var(--mid)]">The letters are effects too. Try them.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-7 gap-y-3 font-medium">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <DrawUnderline
                    as="a"
                    href={href}
                    className="rounded-sm py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]"
                  >
                    {label}
                  </DrawUnderline>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <HoverLetters />
      </div>

      {/* A little green in the air over the lawn. In front of the letters, so it tints their
          sheets and the ground alike. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-44 bg-[linear-gradient(transparent,rgb(132_186_74/0.2))] sm:h-[clamp(14rem,27vw,25rem)] dark:bg-[linear-gradient(transparent,rgb(92_138_58/0.12))]"
      />
      <Grass className="absolute inset-x-0 bottom-0 z-20 h-28 sm:h-[clamp(9rem,17vw,16rem)]" />
    </footer>
  );
}
