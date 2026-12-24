import { HoverLetters, letterCount } from "@/components/hero/letters";
import { TailwindLogotype } from "@/components/hero/tailwind-logotype";
import { effects } from "@/lib/registry";

/**
 * The hero. The word HOVER, one letter to a panel, and every panel is a different shipped
 * effect: the visitor learns what the product is by touching its name. The line beside the
 * headline then says how many more there are and where, which is the reason to scroll.
 *
 * Every element is shipped inventory or the stack the product targets (docs/DESIGN.md § The
 * hero contains no decorative filler). It is achromatic until the pointer arrives, like the
 * rest of the page, and short enough for the first tiles to show above the fold on a laptop.
 */
export function Hero() {
  return (
    <section className="pb-14 pt-4 sm:pt-6">
      <HoverLetters />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-14">
        {/* The mark is sized in em so it tracks the type; nowrap keeps it with its word. */}
        <h1 className="text-balance font-display text-[clamp(2.25rem,11vw,3rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-[var(--ink)] sm:text-[clamp(3rem,5.4vw,4rem)]">
          Hover effects for React and{" "}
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

        <div className="max-w-md text-[var(--mid)] lg:max-w-[22rem]">
          <p className="font-display text-[1.375rem] font-medium leading-[1.2] tracking-[-0.025em] text-[var(--ink)]">
            Every letter up there is an effect. The other {effects.length - letterCount} are
            below.
          </p>
          <p className="mt-2.5 text-[15px] leading-relaxed">
            One file each, no dependencies. Built for landing pages, not dashboards.
          </p>
        </div>
      </div>
    </section>
  );
}
