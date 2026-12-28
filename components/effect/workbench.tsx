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

/** A round control on the stage. It uses the stage's own tokens, so it follows its background. */
const round = [
  "inline-flex h-10 items-center justify-center rounded-full border text-xs font-medium",
  "[transition:color_200ms_cubic-bezier(0.23,1,0.32,1),background-color_200ms_cubic-bezier(0.23,1,0.32,1),transform_140ms_cubic-bezier(0.23,1,0.32,1)]",
  "hover:text-[var(--charge)] active:[transform:scale(0.94)]",
  "focus-visible:text-[var(--charge)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]",
].join(" ");
const quiet = "border-[var(--rule)] bg-[var(--surface)] text-[var(--mid)]";

const icon = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  className: "size-4",
} as const;

const views = [
  { id: "preview", label: "Preview" },
  { id: "code", label: "Code" },
] as const;
type View = (typeof views)[number]["id"];

/**
 * The top of an effect's page: the effect on a large stage, its code one tab behind it, and a panel
 * beside it that says what it is and gives it away.
 *
 * The background can be flipped on its own, so an effect can be judged on the one it will ship on:
 * `.dark` and `.light` both redefine the HoverUI tokens for everything inside them
 * (app/globals.css). Until someone flips it, it has neither class and follows the page, so the
 * server's HTML is right in both themes.
 *
 * With `controls` the panel also takes sliders for the effect's own number props, and the stage
 * gets slow motion. `intro`, `code`, `facts` and `install` are server HTML, passed through.
 */
export function Workbench({
  slug,
  name,
  controls,
  example,
  intro,
  code,
  facts,
  install,
}: {
  slug: string;
  /** The component's name, for the line that says where the copied props go. */
  name: string;
  controls?: EffectControl[];
  /** The preview's source, ready to paste, where it can stand on its own (lib/item.ts). */
  example?: string | null;
  /** The effect's name and what it does. First in the panel, and first on a phone. */
  intro: React.ReactNode;
  /** What is behind the Code tab. */
  code: React.ReactNode;
  facts: React.ReactNode;
  install: React.ReactNode;
}) {
  const [view, setView] = React.useState<View>("preview");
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

  /** Left and right go between the tabs, and take focus along, as tabs do. */
  const onTabKey = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const to = view === "preview" ? "code" : "preview";
    setView(to);
    document.getElementById(`tab-${to}`)?.focus();
  };

  /**
   * A finger can take a slider anywhere along its row. Safari only lets go of its own by the
   * handle, which is not drawn here, so on touch the row does the work and the input is left for
   * the keyboard and screen readers. It waits for a sideways move, so a scroll that starts on it
   * changes nothing.
   */
  const slideTo = (row: HTMLElement, x: number, { prop, min, max, step }: EffectControl) => {
    const box = row.getBoundingClientRect();
    const along = Math.min(1, Math.max(0, (x - box.left) / box.width));
    const next = Number((min + Math.round((along * (max - min)) / step) * step).toFixed(4));
    setSettings((all) => ({ ...all, [prop]: Math.min(max, next) }));
  };
  const finger = React.useRef({ x: 0, y: 0, sliding: false });

  const theme = chosen ?? page;

  return (
    <div
      data-charge-anchor=""
      className="gallery-tile grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-[28px] p-1.5 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:grid-rows-[auto_minmax(0,1fr)]"
    >
      <div className="px-4 pb-3 pt-4 sm:px-5 lg:col-start-2 lg:px-4 lg:pb-0">{intro}</div>

      {/* The id is where the preview's own links point, as it is on the gallery's tiles. */}
      <section
        ref={section}
        id={slug}
        aria-label="Live preview and code"
        className={`${chosen ?? ""} gallery-stage relative flex scroll-mt-24 flex-col rounded-[22px] border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-[660px]`}
      >
        <div className="flex items-center justify-between gap-3 p-3">
          <div
            role="tablist"
            aria-label="Show"
            onKeyDown={onTabKey}
            className="inline-flex rounded-full border border-[var(--rule)] bg-[color-mix(in_srgb,var(--rule)_40%,var(--paper))] p-0.5"
          >
            {views.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-controls={`panel-${id}`}
                aria-selected={view === id}
                tabIndex={view === id ? 0 : -1}
                onClick={() => setView(id)}
                className={`${segment(view === id)} px-4 py-2 text-[13px] pointer-coarse:py-3`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setChosen(theme === "dark" ? "light" : "dark")}
            aria-label={`Show it on a ${theme === "dark" ? "light" : "dark"} background`}
            title={theme === "dark" ? "Light background" : "Dark background"}
            className={`${round} ${quiet} w-10`}
          >
            <svg {...icon}>
              {theme === "dark" ? (
                <path d="M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9M12 2.5v1.5M12 20v1.5M2.5 12H4M20 12h1.5M5.3 5.3l1 1M17.7 17.7l1 1M18.7 5.3l-1 1M6.3 17.7l-1 1" />
              ) : (
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
              )}
            </svg>
          </button>
        </div>

        <div
          role="tabpanel"
          id="panel-preview"
          aria-labelledby="tab-preview"
          hidden={view !== "preview"}
          className="flex min-h-0 flex-1 flex-col [&[hidden]]:hidden"
        >
          <div
            key={run}
            ref={stage}
            // A real pointer on the effect takes over from the demonstration.
            onPointerOver={(event) => {
              if (event.nativeEvent.isTrusted) endDemo(false);
            }}
            className="flex min-h-[340px] flex-1 items-center justify-center px-3 py-2 sm:min-h-[420px] sm:px-8"
          >
            <EffectPreview slug={slug} settings={settings} />
          </div>
          <div className="flex items-center justify-between gap-3 p-3">
            <p className="pl-2 text-xs text-[var(--mid)]">
              <span className="pointer-coarse:hidden">Hover it, then tab to it.</span>
              <span className="hidden pointer-coarse:inline">Try it with a finger.</span>
            </p>
            <div className="flex items-center gap-2">
              {controls ? (
                <button
                  type="button"
                  aria-pressed={slow}
                  onClick={() => setSlow((on) => !on)}
                  className={`${round} whitespace-nowrap px-4 ${slow ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] hover:text-[var(--paper)] focus-visible:text-[var(--paper)]" : quiet}`}
                >
                  Slow motion
                </button>
              ) : null}
              <button
                type="button"
                onClick={reset}
                aria-label={controls ? "Start the preview again, with its own settings" : "Start the preview again"}
                title="Start again"
                className={`${round} ${quiet} w-10`}
              >
                <svg {...icon}>
                  <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4v4.5H8" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div
          role="tabpanel"
          id="panel-code"
          aria-labelledby="tab-code"
          hidden={view !== "code"}
          className="flex h-[70vh] min-h-0 flex-col rounded-b-[21px] bg-[var(--paper)] lg:h-auto lg:flex-1 [&[hidden]]:hidden"
        >
          {code}
        </div>
      </section>

      {/* One column beside the stage. Under it, on a tablet, the facts and the command share a row. */}
      <div className="grid content-start gap-x-8 gap-y-6 px-4 pb-4 pt-3 sm:px-5 md:max-lg:grid-cols-2 lg:col-start-2 lg:flex lg:flex-col lg:px-4">
        {controls ? (
          <div className="md:max-lg:col-span-2">
            <div className="grid gap-2">
              {controls.map((control) => {
                const { prop, label, min, max, step, value, unit = "" } = control;
                const now = settings[prop] ?? value;
                return (
                  <label
                    key={prop}
                    onPointerDown={(event) => {
                      finger.current = { x: event.clientX, y: event.clientY, sliding: false };
                    }}
                    onPointerMove={(event) => {
                      if (!event.buttons || event.target instanceof HTMLInputElement) return;
                      const { x, y } = finger.current;
                      const across = Math.abs(event.clientX - x);
                      if (across > 6 && across > Math.abs(event.clientY - y)) finger.current.sliding = true;
                      if (finger.current.sliding) slideTo(event.currentTarget, event.clientX, control);
                    }}
                    onClick={(event) => {
                      // A tap sends a second click, to the input, that says nothing about where.
                      if (event.target instanceof HTMLInputElement) return;
                      slideTo(event.currentTarget, event.clientX, control);
                    }}
                    className="relative flex h-11 cursor-grab touch-pan-y select-none items-center justify-between overflow-hidden rounded-xl border border-[var(--rule)] bg-[var(--paper)] px-4 text-sm [transition:color_200ms_cubic-bezier(0.23,1,0.32,1)] hover:text-[var(--charge)] active:cursor-grabbing has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--charge)]"
                  >
                    {/* How far along it is, with a line at the end to take hold of. */}
                    <span
                      aria-hidden
                      className="absolute inset-y-0 left-0 w-full origin-left border-r-2 border-current bg-[color-mix(in_srgb,currentColor_9%,transparent)]"
                      style={{ width: `${((now - min) / (max - min)) * 100}%` }}
                    />
                    <span className="relative">{label}</span>
                    <output className="relative font-mono text-xs tabular-nums">
                      {now}
                      {unit}
                    </output>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={now}
                      aria-valuetext={`${now}${unit}`}
                      onChange={(event) => {
                        const next = event.currentTarget.valueAsNumber;
                        setSettings((all) => ({ ...all, [prop]: next }));
                      }}
                      className="absolute inset-0 size-full cursor-[inherit] touch-pan-y opacity-0 pointer-coarse:pointer-events-none"
                    />
                  </label>
                );
              })}
            </div>
            <div className="mt-2 flex min-h-11 items-center gap-2 text-xs">
              {changed ? (
                <>
                  <code className="min-w-0 flex-1 pl-1 font-mono leading-relaxed [overflow-wrap:anywhere]">
                    <span className="text-[var(--mid)]">&lt;{name} </span>
                    {changed}
                  </code>
                  <CopyButton text={changed} label="your settings" className="size-10 rounded-full" />
                </>
              ) : (
                <p className="pl-1 text-[var(--mid)]">Drag one, then copy your settings here.</p>
              )}
            </div>
          </div>
        ) : null}
        {facts}
        <div className="lg:mt-auto">
          {install}
          {example ? (
          <CopyButton
            text={example}
            label="this example"
            className="mt-2 h-11 w-full rounded-full border border-[var(--rule)] text-sm font-medium"
          >
            Copy this example
          </CopyButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}
