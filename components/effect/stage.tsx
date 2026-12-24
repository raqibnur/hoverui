"use client";

import * as React from "react";

import { segment } from "@/components/effect/segment";
import { EffectPreview, useLoadNear } from "@/components/gallery/previews";

type Theme = "light" | "dark";

const pageTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

const watchPageTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

/**
 * The effect with room to perform. The background can be flipped on its own, so an effect can
 * be judged on the one it will ship on: `.dark` and `.light` both redefine the HoverUI tokens
 * for everything inside them (app/globals.css). Until someone flips it, it has neither class
 * and follows the page, so the server's HTML is right in both themes.
 */
export function EffectStage({ slug }: { slug: string }) {
  const section = React.useRef<HTMLElement>(null);
  useLoadNear(section, slug);
  const [chosen, setChosen] = React.useState<Theme | null>(null);
  const page = React.useSyncExternalStore(watchPageTheme, pageTheme, () => "light" as const);
  // Remounting is the honest reset: it returns the effect to its authored resting state
  // without the preview having to expose one.
  const [run, setRun] = React.useState(0);

  return (
    // The id is where the preview's own links point, as it is on the gallery's tiles.
    <section
      ref={section}
      id={slug}
      aria-label="Live preview"
      data-charge-anchor=""
      className="gallery-tile relative scroll-mt-28 rounded-[22px] p-1.5"
    >
      <div
        key={run}
        className={`${chosen ?? ""} gallery-stage relative flex min-h-[340px] items-center justify-center rounded-2xl border border-[var(--rule)] bg-[var(--paper)] p-8 text-[var(--ink)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] sm:min-h-[460px]`}
      >
        <EffectPreview slug={slug} />
      </div>
      <div className="flex items-center justify-between gap-3 py-2 pl-3 pr-2">
        <p className="text-xs text-[var(--mid)]">
          <span className="pointer-coarse:hidden">Hover it, then tab to it.</span>
          <span className="hidden pointer-coarse:inline">Try it with a finger.</span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            aria-label="Reset the preview"
            title="Reset"
            className={[
              "inline-flex size-8 items-center justify-center rounded-full border border-[var(--rule)] text-[var(--mid)]",
              "[transition:color_200ms_cubic-bezier(0.23,1,0.32,1),transform_140ms_cubic-bezier(0.23,1,0.32,1)]",
              "hover:text-[var(--charge)] active:[transform:scale(0.94)]",
              "focus-visible:text-[var(--charge)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]",
            ].join(" ")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-4">
              <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4v4.5H8" />
            </svg>
          </button>
          <div
            role="group"
            aria-label="Stage background"
            className="inline-flex rounded-full border border-[var(--rule)] bg-[var(--paper)] p-0.5"
          >
            {(["light", "dark"] as const).map((theme) => {
              const on = (chosen ?? page) === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChosen(theme)}
                  className={`${segment(on)} capitalize`}
                >
                  {theme}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
