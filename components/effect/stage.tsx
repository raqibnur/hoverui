"use client";

import * as React from "react";

import { demoPointer } from "@/components/effect/demo-pointer";
import { segment } from "@/components/effect/segment";
import { CopyButton } from "@/components/gallery/copy-button";
import { EffectPreview, type Settings, useLoadNear } from "@/components/gallery/previews";
import type { EffectControl } from "@/lib/registry";

type Theme = "light" | "dark";

const pageTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

const watchPageTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

const SLOW = 0.25;
/** How long the effect stays played after the last change to a slider. */
const DEMO_MS = 1200;

const round = [
  "inline-flex h-8 items-center justify-center rounded-full border text-xs font-medium",
  "[transition:color_200ms_cubic-bezier(0.23,1,0.32,1),background-color_200ms_cubic-bezier(0.23,1,0.32,1),transform_140ms_cubic-bezier(0.23,1,0.32,1)]",
  "hover:text-[var(--charge)] active:[transform:scale(0.94)]",
  "focus-visible:text-[var(--charge)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]",
].join(" ");

/**
 * The effect with room to perform. The background can be flipped on its own, so an effect can
 * be judged on the one it will ship on: `.dark` and `.light` both redefine the HoverUI tokens
 * for everything inside them (app/globals.css). Until someone flips it, it has neither class
 * and follows the page, so the server's HTML is right in both themes.
 *
 * With `controls` it also takes sliders for the effect's own number props, and slow motion.
 */
export function EffectStage({
  slug,
  name,
  controls,
  example,
}: {
  slug: string;
  /** The component's name, for the line that says where the copied props go. */
  name: string;
  controls?: EffectControl[];
  /** The preview's source, ready to paste, where it can stand on its own (lib/item.ts). */
  example?: string | null;
}) {
  const section = React.useRef<HTMLElement>(null);
  useLoadNear(section, slug);
  const [chosen, setChosen] = React.useState<Theme | null>(null);
  const page = React.useSyncExternalStore(watchPageTheme, pageTheme, () => "light" as const);
  // Remounting is the honest reset: it returns the effect to its authored resting state
  // without the preview having to expose one.
  const [run, setRun] = React.useState(0);

  const stage = React.useRef<HTMLDivElement>(null);
  const [settings, setSettings] = React.useState<Settings>({});
  const demo = React.useRef<{ stop: () => void; timer: number } | null>(null);

  const endDemo = (stop: boolean) => {
    if (!demo.current) return;
    window.clearTimeout(demo.current.timer);
    if (stop) demo.current.stop();
    demo.current = null;
  };

  // After the effect has taken the new setting, play it, then let go once the slider rests.
  const pointer = React.useRef<ReturnType<typeof demoPointer> | null>(null);
  React.useEffect(() => {
    const preview = stage.current?.firstElementChild;
    if (!preview || !Object.keys(settings).length) return;
    if (demo.current) window.clearTimeout(demo.current.timer);
    else pointer.current = demoPointer(preview);
    const { play, stop } = pointer.current!;
    play();
    demo.current = { stop, timer: window.setTimeout(() => endDemo(true), DEMO_MS) };
  }, [settings]);
  React.useEffect(() => () => endDemo(false), []);

  const [slow, setSlow] = React.useState(false);
  React.useEffect(() => {
    const el = stage.current;
    if (!el || !slow) return;
    // Every transition the effect starts, caught as it starts. All of them at once, because
    // some effects are two movements that have to stay in step.
    const slowDown = () => {
      for (const animation of el.getAnimations({ subtree: true })) {
        if (animation.playbackRate !== SLOW) animation.updatePlaybackRate(SLOW);
      }
    };
    el.addEventListener("transitionrun", slowDown);
    el.addEventListener("animationstart", slowDown);
    slowDown();
    return () => {
      el.removeEventListener("transitionrun", slowDown);
      el.removeEventListener("animationstart", slowDown);
      for (const animation of el.getAnimations({ subtree: true })) animation.updatePlaybackRate(1);
    };
  }, [slow, run]);

  const reset = () => {
    endDemo(false);
    setSettings({});
    setRun((n) => n + 1);
  };

  const changed = (controls ?? [])
    .filter(({ prop, value }) => settings[prop] !== undefined && settings[prop] !== value)
    .map(({ prop }) => `${prop}={${settings[prop]}}`)
    .join(" ");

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
        ref={stage}
        // A real pointer on the effect takes over from the demonstration.
        onPointerOver={(event) => {
          if (event.nativeEvent.isTrusted) endDemo(false);
        }}
        className={`${chosen ?? ""} gallery-stage relative flex min-h-[340px] items-center justify-center rounded-2xl border border-[var(--rule)] bg-[var(--paper)] p-4 sm:p-8 text-[var(--ink)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] sm:min-h-[460px]`}
      >
        <EffectPreview slug={slug} settings={settings} />
      </div>
      <div className="flex items-center justify-between gap-3 py-2 pl-3 pr-2">
        <p className={`text-xs text-[var(--mid)] ${controls || example ? "max-sm:sr-only" : ""}`}>
          <span className="pointer-coarse:hidden">Hover it, then tab to it.</span>
          <span className="hidden pointer-coarse:inline">Try it with a finger.</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {example ? (
            <CopyButton
              text={example}
              label="this example"
              className="h-8 whitespace-nowrap rounded-full border border-[var(--rule)] px-3 text-xs"
            >
              Copy this example
            </CopyButton>
          ) : null}
          {controls ? (
            <button
              type="button"
              aria-pressed={slow}
              onClick={() => setSlow((on) => !on)}
              className={`${round} whitespace-nowrap px-3 ${slow ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] hover:text-[var(--paper)] focus-visible:text-[var(--paper)]" : "border-[var(--rule)] text-[var(--mid)]"}`}
            >
              Slow motion
            </button>
          ) : null}
          <button
            type="button"
            onClick={reset}
            aria-label={controls ? "Reset the preview and its settings" : "Reset the preview"}
            title="Reset"
            className={`${round} w-8 border-[var(--rule)] text-[var(--mid)]`}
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
      {controls ? (
        <div className="border-t border-[var(--rule)] px-3 pb-3 pt-4">
          <div className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
            {controls.map(({ prop, label, min, max, step, value, unit = "" }) => (
              <label key={prop} className="block text-sm">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-medium">{label}</span>
                  <output className="font-mono text-xs tabular-nums text-[var(--mid)]">
                    {settings[prop] ?? value}
                    {unit}
                  </output>
                </span>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={settings[prop] ?? value}
                  aria-valuetext={`${settings[prop] ?? value}${unit}`}
                  onChange={(event) => {
                    const next = event.currentTarget.valueAsNumber;
                    setSettings((all) => ({ ...all, [prop]: next }));
                  }}
                  className="effect-slider mt-1 block h-8 w-full"
                />
              </label>
            ))}
          </div>
          <div className="mt-3 flex min-h-11 items-center gap-2 rounded-xl border border-[var(--rule)] bg-[var(--paper)] py-1 pl-4 pr-1.5 text-[13px]">
            {changed ? (
              <>
                <code className="min-w-0 flex-1 font-mono [overflow-wrap:anywhere]">
                  <span className="text-[var(--mid)]">&lt;{name} </span>
                  {changed}
                </code>
                <CopyButton text={changed} label="your settings" className="size-8 rounded-lg" />
              </>
            ) : (
              <p className="text-[var(--mid)]">Move a slider, then copy your settings from here.</p>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
