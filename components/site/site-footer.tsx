import { FocusMarks } from "@/components/gallery/tile";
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
 * The end of the page, and the last thing to play with: one more gallery tile, as wide as the
 * gallery. The same bezel, recessed stage, focus marks and strip as the others, so the page ends
 * in its own language (docs/DESIGN.md § The footer).
 *
 * On the stage the word HOVER stands in a lawn, one letter to a panel and every panel a
 * different shipped effect that links back up to its tile. The grass is positioned against the
 * stage and listens to it, so it answers while the pointer is on a letter as well as between
 * them. `pan-y` leaves vertical swipes to the page.
 */
export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-6 pb-6 pt-4 sm:pt-8">
      <div
        data-charge-anchor=""
        className="gallery-tile group/tile relative flex flex-col rounded-[22px] p-1.5"
      >
        <div className="gallery-stage relative overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--paper)] px-2.5 pb-16 pt-12 shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] [touch-action:pan-y_pinch-zoom] sm:px-10 sm:pb-24 sm:pt-16">
          <FocusMarks />
          <div className="relative mb-9 text-center sm:mb-12">
            <h2 className="font-display whitespace-nowrap text-[clamp(1.25rem,6.9vw,2.75rem)] font-semibold leading-[1] tracking-[-0.045em] text-[var(--ink)] sm:text-[clamp(2.75rem,5.4vw,4rem)]">
              That was all {effects.length}.
              <br />
              Now touch some grass.
            </h2>
            <p className="mx-auto mt-4 max-w-[17rem] text-balance text-[15px] leading-relaxed text-[var(--mid)] sm:max-w-md sm:text-base">
              The letters work too. Each one is an effect from the page above, and takes you
              back to it.
            </p>
          </div>

          <HoverLetters />
          <Grass className="absolute inset-x-0 bottom-0 z-20 h-24 sm:h-40" />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-2 pl-2 pr-3 pt-3">
          <div className="min-w-0 flex-1 basis-56">
            <p className="text-[15px] font-medium tracking-[-0.01em] text-[var(--ink)]">HoverUI</p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--mid)] [transition:color_300ms_cubic-bezier(0.23,1,0.32,1)] group-hover/tile:text-[var(--charge)]">
              one file each · no dependencies<span className="hidden sm:inline"> · MIT</span>
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[var(--ink)]">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <DrawUnderline
                    as="a"
                    href={href}
                    className="rounded-sm py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--surface)]"
                  >
                    {label}
                  </DrawUnderline>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
