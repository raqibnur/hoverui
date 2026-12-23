"use client";

import * as React from "react";

type CutWordProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** The word. It is cut across the middle, so a short one in large type works best. */
  children: string;
  /** The small line inside the cut. Real text: screen readers get it after the word. */
  inside: React.ReactNode;
  /** Classes for the small line: size, colour, tracking. */
  insideClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** From when it starts to play: it opens in 240ms, and the line inside needs time to be read. */
const PRESS_HOLD_MS = 1100;

/**
 * Keeps `data-hui-on` on the effect while something has it open: a cursor, keyboard focus or
 * a finger. One attribute for all three, so none of them can leave it on behind another.
 *
 * The listening is done by the link or button around the effect, if there is one, and the
 * host is found through its child, so a ref passed to this component is left alone.
 */
function useOpen(inner: React.RefObject<HTMLElement | null>, holdMs: number, as?: string) {
  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
    const control = host.closest<HTMLElement>("a,button,[role=button],summary") ?? host;
    let step: number | undefined;
    let hovering = false;
    let focused = false;
    let pressed = false;
    /** When this press began to play. 0 while it is still waiting, and once it is over. */
    let playedAt = 0;

    const sync = () => host.toggleAttribute("data-hui-on", hovering || focused || playedAt > 0);
    const play = () => {
      playedAt = performance.now();
      sync();
    };
    const rest = () => {
      playedAt = 0;
      sync();
    };
    const enter = (event: PointerEvent) => {
      // G7: this path is for a cursor. A finger has its own below, on any device.
      if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
      hovering = true;
      sync();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = false;
      sync();
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, and must not hold it open.
      focused = event.target instanceof Element && event.target.matches(":focus-visible");
      sync();
    };
    const blur = () => {
      focused = false;
      sync();
    };
    const down = (event: PointerEvent) => {
      // Pressing takes over from the keyboard. The browser sends no focus event for it.
      focused = false;
      sync();
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      window.clearTimeout(step);
      pressed = true;
      playedAt = 0;
      step = window.setTimeout(play, PRESS_WAIT_MS);
    };
    const up = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      // A tap can be over before the wait is. It was still a press, so it still plays.
      if (!playedAt) play();
      step = window.setTimeout(rest, Math.max(0, holdMs - (performance.now() - playedAt)));
    };
    const cancel = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      rest();
    };

    control.addEventListener("pointerenter", enter);
    control.addEventListener("pointerleave", leave);
    control.addEventListener("focusin", focus);
    control.addEventListener("focusout", blur);
    control.addEventListener("pointerdown", down);
    control.addEventListener("pointerup", up);
    control.addEventListener("pointercancel", cancel);
    return () => {
      window.clearTimeout(step);
      host.removeAttribute("data-hui-on");
      control.removeEventListener("pointerenter", enter);
      control.removeEventListener("pointerleave", leave);
      control.removeEventListener("focusin", focus);
      control.removeEventListener("focusout", blur);
      control.removeEventListener("pointerdown", down);
      control.removeEventListener("pointerup", up);
      control.removeEventListener("pointercancel", cancel);
    };
  }, [inner, holdMs, as]);
}

/**
 * Technique (G4, G5, G12).
 *
 * The word is there twice in the same place, one copy clipped to its top half and one to its
 * bottom half. Opening moves them apart and a little sideways past each other, the way the
 * two sides of anything slip once a blade is through. The line inside is clipped to the gap
 * on the same timing, so it is uncovered by the word opening and never fades in over it.
 *
 * Everything is worked out from `--hui-go` in CSS, in ems, so the cut is in proportion at any
 * size. The halves move out of the line box and shift nothing around them: leave about a
 * fifth of the type size free above and below.
 *
 * It opens in G3's enter band and closes in its release band, both on the out-curve. The
 * spring would push the halves through each other.
 *
 * G8: at rest the word is whole. On touch a press opens it, holds it long enough to read, and
 * closes it. G10: under reduced motion it is open or shut, with nothing in between.
 */
export function CutWord({
  children,
  inside,
  insideClassName = "text-[0.2em] tracking-wide",
  className,
  ...props
}: CutWordProps) {
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, PRESS_HOLD_MS);

  const timing =
    "[transition-duration:calc(420ms-180ms*var(--hui-go))] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:[transition-duration:0ms]";

  return (
    <span
      {...props}
      className={[
        "relative inline-block whitespace-nowrap",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
        "[-webkit-tap-highlight-color:transparent]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/*
       * The outer edges of both clips are well outside the box, so nothing that hangs out of
       * the line is lost. The top half goes half a pixel past the cut, or the join can show.
       */}
      <span
        ref={inner}
        className={`block transition-transform [clip-path:inset(-0.4em_-0.4em_calc(48%-0.5px)_-0.4em)] [transform:translate(calc(var(--hui-go)*0.035em),calc(var(--hui-go)*-0.17em))] ${timing}`}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-0 block select-none transition-transform [clip-path:inset(52%_-0.4em_-0.4em_-0.4em)] [transform:translate(calc(var(--hui-go)*-0.035em),calc(var(--hui-go)*0.17em))] ${timing}`}
      >
        {children}
      </span>{" "}
      <span
        className={`pointer-events-none absolute inset-x-0 top-[52%] flex h-[0.34em] -translate-y-1/2 items-center justify-center transition-[clip-path] [clip-path:inset(calc(50%*(1-var(--hui-go)))_-1em)] ${timing}`}
      >
        <span className={`leading-none ${insideClassName}`}>{inside}</span>
      </span>
    </span>
  );
}
