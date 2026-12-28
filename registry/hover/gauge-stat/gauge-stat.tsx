"use client";

import * as React from "react";

type GaugeStatProps = React.ComponentPropsWithoutRef<"span"> & {
  /** Where the needle ends up. */
  value: number;
  /** Where the scale starts. */
  min?: number;
  /** Where it ends. */
  max?: number;
  /**
   * The figure, in words. It sits in the open part of the dial and is all a screen reader
   * gets, so say what is being measured as well.
   */
  children: React.ReactNode;
  /** Classes for the needle and the mark at the value: their colour. */
  needleClassName?: string;
};

/** The dial leaves its bottom third open, for the figure. */
const START = -120;
const SWEEP = 240;
const TICKS = 25;

/** How much of the dial should be on screen before the needle swings on touch. */
const IN_VIEW = 0.6;
/** One that stops short of that, being too tall or clipped, swings this long after it stops. */
const IN_VIEW_WAIT_MS = 500;

/**
 * Technique (G5, G12, G16).
 *
 * `--hui-go` is 0 with the needle on its peg and 1 at the value, and the needle works out its
 * angle from that. Hover and focus are CSS alone, from the gauge or from the link or button
 * around it. A needle turned round halfway goes back from where it is.
 *
 * The swing is 450ms on the spring. That curve is at the value after 200ms, inside G3's enter
 * band: the rest is the needle running past it and coming back. Going home has no overshoot,
 * because the peg is in the way.
 *
 * G8: on a mouse it rests on the peg, like any gauge with nothing going through it, and a mark
 * on the scale shows where it will go. Where there is no hover it rests at the value, and
 * swings there once, the first time it is scrolled to. One already on screen when the page
 * loads is left alone. G10: under reduced motion it rests at the value, and the scale darkens.
 */
export function GaugeStat({
  value,
  min = 0,
  max = 100,
  children,
  needleClassName = "text-red-600",
  className,
  ...props
}: GaugeStatProps) {
  const inner = React.useRef<SVGSVGElement>(null);
  const share = max === min ? 0 : Math.min(1, Math.max(0, (value - min) / (max - min)));
  const turn = share * SWEEP;

  React.useEffect(() => {
    const el = inner.current?.parentElement;
    if (!el) return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const control = el.closest<HTMLElement>("a,button,[role=button],summary") ?? el;
    let waiting = false;
    let fallback: number | undefined;
    const swing = () => {
      if (!waiting) return;
      waiting = false;
      observer.disconnect();
      window.clearTimeout(fallback);
      el.style.removeProperty("--hui-go");
    };
    const observer = new IntersectionObserver(
      (entries) => {
        // Several can arrive at once on a busy page. Only the newest is still true.
        const entry = entries[entries.length - 1];
        if (!waiting) {
          if (entry.isIntersecting) return observer.disconnect();
          waiting = true;
          // At once, or a gauge scrolled to straight away would be seen falling first.
          el.style.setProperty("--hui-duration", "0ms");
          el.style.setProperty("--hui-go", "0");
          void el.getBoundingClientRect();
          el.style.removeProperty("--hui-duration");
        } else if (entry.intersectionRatio >= IN_VIEW) {
          swing();
        } else {
          // Started again at each step, so it only runs out once the gauge stops moving, and
          // not at all if it has gone past.
          window.clearTimeout(fallback);
          if (entry.isIntersecting) fallback = window.setTimeout(swing, IN_VIEW_WAIT_MS);
        }
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, IN_VIEW] },
    );
    observer.observe(el);
    // The waiting state is written inline, which no focus rule can outrank.
    control.addEventListener("focusin", swing);

    return () => {
      observer.disconnect();
      control.removeEventListener("focusin", swing);
      window.clearTimeout(fallback);
      el.style.removeProperty("--hui-go");
    };
  }, []);

  return (
    <span
      {...props}
      className={[
        "relative inline-block aspect-square",
        // On the peg, and the timing for going there.
        "[--hui-go:0] [--hui-lit:0] [--hui-duration:420ms] [--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        // G7: hover carries (hover: hover) and pointer-fine the rest, so on a phone or tablet a
        // tap cannot latch it. On a laptop with a touchscreen one lasts until the next tap.
        "pointer-fine:hover:[--hui-go:1] pointer-fine:hover:[--hui-lit:1] pointer-fine:hover:[--hui-duration:450ms] pointer-fine:hover:[--hui-ease:cubic-bezier(0.34,1.4,0.64,1)]",
        "[@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-go:1] [@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-lit:1] [@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-duration:450ms] [@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-ease:cubic-bezier(0.34,1.4,0.64,1)]",
        // G9: the same arrival for the keyboard.
        "focus-visible:[--hui-go:1] focus-visible:[--hui-lit:1] focus-visible:[--hui-duration:450ms] focus-visible:[--hui-ease:cubic-bezier(0.34,1.4,0.64,1)] focus-visible:outline-none focus-visible:ring-2",
        "[:is(a,button,[role=button],summary):focus-visible_&]:[--hui-go:1] [:is(a,button,[role=button],summary):focus-visible_&]:[--hui-lit:1] [:is(a,button,[role=button],summary):focus-visible_&]:[--hui-duration:450ms] [:is(a,button,[role=button],summary):focus-visible_&]:[--hui-ease:cubic-bezier(0.34,1.4,0.64,1)]",
        // G8 and G10: at the value where there is no hover, or where movement is declined.
        // Doubled so these outrank the resting value, since a media query adds nothing (G16).
        "[@media_not_all_and_(hover:hover)_and_(pointer:fine)]:[&&]:[--hui-go:1] [@media_not_all_and_(hover:hover)_and_(pointer:fine)]:[&&]:[--hui-lit:1] [@media_not_all_and_(hover:hover)_and_(pointer:fine)]:[&&]:[--hui-duration:450ms] [@media_not_all_and_(hover:hover)_and_(pointer:fine)]:[&&]:[--hui-ease:cubic-bezier(0.34,1.4,0.64,1)]",
        "motion-reduce:[&&]:[--hui-go:1]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg ref={inner} viewBox="0 0 200 200" aria-hidden="true" className="block size-full">
        <g
          stroke="currentColor"
          strokeWidth="1.5"
          className="[opacity:calc(0.45+0.45*var(--hui-lit))] [transition:opacity_200ms_ease]"
        >
          {Array.from({ length: TICKS }, (_, i) => (
            <path
              key={i}
              // Every fourth one is long, so the two ends and the middle are.
              d={i % 4 === 0 ? "M100 8V24" : "M100 8V16"}
              transform={`rotate(${START + (SWEEP / (TICKS - 1)) * i} 100 100)`}
            />
          ))}
        </g>
        <g className={needleClassName} fill="currentColor">
          <path d="M100 6 95 -2h10Z" transform={`rotate(${START + turn} 100 100)`} />
          <g
            className="[transform-origin:100px_100px] [transform:rotate(calc(var(--hui-start)+var(--hui-go)*var(--hui-turn)))] motion-safe:[transition:transform_var(--hui-duration)_var(--hui-ease)]"
            style={{ "--hui-start": `${START}deg`, "--hui-turn": `${turn}deg` } as React.CSSProperties}
          >
            {/* Longer behind the pivot than it needs to be, which is what balances a real one. */}
            <path d="M99 20h2l2.5 98h-7Z" />
            <circle cx="100" cy="100" r="8" />
          </g>
        </g>
      </svg>
      <span className="absolute inset-x-0 top-[66%] flex flex-col items-center text-center">
        {children}
      </span>
    </span>
  );
}
