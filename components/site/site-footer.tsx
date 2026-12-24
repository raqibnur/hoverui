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
 * The end of the page, and the last thing to play with. The word HOVER stands in a lawn, one
 * letter to a panel and every panel a different shipped effect that links back up to its tile.
 * The lawn parts around the pointer (docs/DESIGN.md § The footer).
 *
 * The grass is positioned against this element and listens to it, so it answers while the
 * pointer is on a letter as well as between them. `pan-y` leaves vertical swipes to the page.
 */
export function SiteFooter() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-[var(--rule)] [touch-action:pan-y_pinch-zoom]">
      <div className="mx-auto w-full max-w-6xl px-6 pb-24 pt-14 sm:pb-28 sm:pt-20">
        <div className="mb-12 grid gap-8 sm:mb-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <h2 className="text-balance font-display text-[clamp(2.25rem,10vw,3rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-[var(--ink)] sm:text-[clamp(3rem,5.4vw,4rem)]">
              That was all {effects.length}.
              <br />
              Now touch some grass.
            </h2>
            <p className="mt-4 max-w-md text-pretty leading-relaxed text-[var(--mid)]">
              The letters work too. Each one is an effect from the page above, and takes you
              back to it.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-7 gap-y-3 font-medium text-[var(--ink)]">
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

      <Grass className="absolute inset-x-0 bottom-0 z-20 h-[150px] sm:h-[180px]" />
    </footer>
  );
}
