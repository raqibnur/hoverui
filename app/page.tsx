import { ChargeField } from "@/components/gallery/charge-field";
import { Gallery } from "@/components/gallery/gallery";
import { Hero } from "@/components/hero/hero";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader, SkipLink } from "@/components/site/site-header";
import { effects } from "@/lib/registry";

/**
 * The home page. Each effect also has its own, at app/effects/[slug]. This file is
 * deliberately only the running order. Each region owns its own markup, its own copy and the reasoning behind its layout:
 *
 *   components/site/site-header.tsx   the pills, the nav, the theme toggle and the skip link
 *   components/hero/hero.tsx          the headline, and the board with a key per effect
 *   components/gallery/gallery.tsx    a section per group, mapped from lib/registry.ts
 *   components/site/site-footer.tsx   the last word: HOVER, five live letters in a lawn
 *
 * `main` sets the measure every one of them lines up against — max-w-6xl and px-6. The header
 * repeats that box rather than nesting inside it, because it is sticky outside `main` and has
 * to arrive at the same edges on its own.
 */
export default function Home() {
  return (
    // Clipped at the window's edge, because the floor under the hero's board runs past `main`.
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      {/* The signature: the only colour on the page, and only under the pointer. */}
      <ChargeField />

      <SkipLink href="#gallery">Skip to the gallery</SkipLink>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6">
        <Hero />
        <Gallery />
      </main>

      <SiteFooter opening={`That was all ${effects.length}.`} />
    </div>
  );
}
