"use client";

import * as React from "react";

/** Props an effect's page is trying out, by name. The gallery passes none. */
export type Settings = Record<string, number>;

type PreviewModule = { default: React.ComponentType<Settings> };

const RETRIES = 3;
const RETRY_MS = 4000;

/**
 * React.lazy, except that a failed download never throws. A rejected import would take the
 * whole gallery down with it, so this retries, then stays pending: the boundary remains
 * suspended and the visitor keeps the preview's static HTML.
 */
function lazyPreview(load: () => Promise<PreviewModule>) {
  const attempt = (left: number): Promise<PreviewModule> =>
    load().catch(
      () =>
        new Promise<PreviewModule>((resolve) => {
          if (left > 0) window.setTimeout(() => resolve(attempt(left - 1)), RETRY_MS);
        }),
    );
  // On the server a missing preview should fail the build, not hang it.
  return React.lazy(() => (typeof window === "undefined" ? load() : attempt(RETRIES)));
}

/**
 * slug -> Preview. Each one is its own chunk, fetched when its tile comes near the viewport.
 * Imported straight from registry/hover/*, so the gallery always runs the shipped file.
 */
const previews: Record<string, React.LazyExoticComponent<React.ComponentType<Settings>>> = {
  "liquid-fill-button": lazyPreview(() => import("@/registry/hover/liquid-fill-button/preview")),
  "magnetic-button": lazyPreview(() => import("@/registry/hover/magnetic-button/preview")),
  "border-trace-button": lazyPreview(() => import("@/registry/hover/border-trace-button/preview")),
  "scramble-button": lazyPreview(() => import("@/registry/hover/scramble-button/preview")),
  "spotlight-card": lazyPreview(() => import("@/registry/hover/spotlight-card/preview")),
  "cipher-card": lazyPreview(() => import("@/registry/hover/cipher-card/preview")),
  "weigh-card": lazyPreview(() => import("@/registry/hover/weigh-card/preview")),
  "electric-border-card": lazyPreview(() => import("@/registry/hover/electric-border-card/preview")),
  "stagger-text": lazyPreview(() => import("@/registry/hover/stagger-text/preview")),
  "draw-underline": lazyPreview(() => import("@/registry/hover/draw-underline/preview")),
  "blur-swap-link": lazyPreview(() => import("@/registry/hover/blur-swap-link/preview")),
  "slide-marquee-link": lazyPreview(() => import("@/registry/hover/slide-marquee-link/preview")),
  "glide-highlight": lazyPreview(() => import("@/registry/hover/glide-highlight/preview")),
  "peek-link": lazyPreview(() => import("@/registry/hover/peek-link/preview")),
  "relay-arrow-button": lazyPreview(() => import("@/registry/hover/relay-arrow-button/preview")),
  "analyzer-card": lazyPreview(() => import("@/registry/hover/analyzer-card/preview")),
  "row-flood": lazyPreview(() => import("@/registry/hover/row-flood/preview")),
  "sibling-recede": lazyPreview(() => import("@/registry/hover/sibling-recede/preview")),
  "dock-swell": lazyPreview(() => import("@/registry/hover/dock-swell/preview")),
  "fan-stack": lazyPreview(() => import("@/registry/hover/fan-stack/preview")),
  "scrub-image": lazyPreview(() => import("@/registry/hover/scrub-image/preview")),
  "register-print": lazyPreview(() => import("@/registry/hover/register-print/preview")),
  "tear-ticket": lazyPreview(() => import("@/registry/hover/tear-ticket/preview")),
  "plucked-list": lazyPreview(() => import("@/registry/hover/plucked-list/preview")),
  "door-button": lazyPreview(() => import("@/registry/hover/door-button/preview")),
  "sundial-card": lazyPreview(() => import("@/registry/hover/sundial-card/preview")),
  "cut-word": lazyPreview(() => import("@/registry/hover/cut-word/preview")),
  "tumbler-price": lazyPreview(() => import("@/registry/hover/tumbler-price/preview")),
  "gauge-stat": lazyPreview(() => import("@/registry/hover/gauge-stat/preview")),
  "avatar-part": lazyPreview(() => import("@/registry/hover/avatar-part/preview")),
  "file-drawer": lazyPreview(() => import("@/registry/hover/file-drawer/preview")),
  "echo-text": lazyPreview(() => import("@/registry/hover/echo-text/preview")),
  "peel-button": lazyPreview(() => import("@/registry/hover/peel-button/preview")),
  "hinge-card": lazyPreview(() => import("@/registry/hover/hinge-card/preview")),
  "louvre-image": lazyPreview(() => import("@/registry/hover/louvre-image/preview")),
  "sag-text": lazyPreview(() => import("@/registry/hover/sag-text/preview")),
  "trade-places-button": lazyPreview(() => import("@/registry/hover/trade-places-button/preview")),
  "exploded-card": lazyPreview(() => import("@/registry/hover/exploded-card/preview")),
  "crop-image": lazyPreview(() => import("@/registry/hover/crop-image/preview")),
  "bracket-link": lazyPreview(() => import("@/registry/hover/bracket-link/preview")),
  "halftone-button": lazyPreview(() => import("@/registry/hover/halftone-button/preview")),
  "compass-card": lazyPreview(() => import("@/registry/hover/compass-card/preview")),
  "depth-image": lazyPreview(() => import("@/registry/hover/depth-image/preview")),
  "breathe-panels": lazyPreview(() => import("@/registry/hover/breathe-panels/preview")),
  "full-quote-card": lazyPreview(() => import("@/registry/hover/full-quote-card/preview")),
  "split-address": lazyPreview(() => import("@/registry/hover/split-address/preview")),
  "crumpled-paper": lazyPreview(() => import("@/registry/hover/crumpled-paper/preview")),
  "subscription-calendar": lazyPreview(() => import("@/registry/hover/subscription-calendar/preview")),
  "drop-stat": lazyPreview(() => import("@/registry/hover/drop-stat/preview")),
  "water-button": lazyPreview(() => import("@/registry/hover/water-button/preview")),
  "clothesline-cards": lazyPreview(() => import("@/registry/hover/clothesline-cards/preview")),
};

/** How far outside the viewport a tile starts loading. About one screen: enough for a fast flick. */
const LOAD_MARGIN = "800px 0px";

type Gate = { promise: Promise<void>; open: () => void };
const gates = new Map<string, Gate>();

function gateFor(slug: string): Gate {
  let gate = gates.get(slug);
  if (!gate) {
    let open = () => {};
    const promise = new Promise<void>((resolve) => {
      open = resolve;
    });
    gate = { promise, open };
    gates.set(slug, gate);
  }
  return gate;
}

/** Opens a preview's gate once `ref` is within LOAD_MARGIN of the viewport. */
export function useLoadNear(ref: React.RefObject<Element | null>, slug: string) {
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        gateFor(slug).open();
        observer.disconnect();
      },
      { rootMargin: LOAD_MARGIN },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, slug]);
}

function GatedPreview({ slug, settings }: { slug: string; settings?: Settings }) {
  // The server never waits, so every preview is in the static HTML at its real size. In the
  // browser React leaves that HTML in place for as long as the boundary below is suspended:
  // nothing is blank, nothing shifts, and the effect's script is not fetched until needed.
  if (typeof window !== "undefined") React.use(gateFor(slug).promise);
  const Preview = previews[slug];
  return Preview ? (
    <Preview {...settings} />
  ) : (
    <span className="font-mono text-xs text-[var(--mid)]">preview missing</span>
  );
}

/** Memoised so a re-render above it never disturbs a boundary that has not hydrated yet. */
export const EffectPreview = React.memo(function EffectPreview({
  slug,
  settings,
}: {
  slug: string;
  settings?: Settings;
}) {
  return (
    <React.Suspense fallback={null}>
      <GatedPreview slug={slug} settings={settings} />
    </React.Suspense>
  );
});
