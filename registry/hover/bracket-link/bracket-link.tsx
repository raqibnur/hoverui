"use client";

import * as React from "react";

type BracketLinkProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** The word or short phrase. It stays on one line. */
  children: string;
  /** Classes for the brackets and for the word once they have passed it: a text colour. */
  activeClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** From when it starts to play: 260ms to open, and a moment to see it closed on the word. */
const PRESS_HOLD_MS = 620;

/**
 * Keeps `data-hui-on` on the effect while something has it open: a cursor, keyboard focus or
 * a finger. One attribute for all three, so none of them can leave it on behind another.
 *
 * The listening is done by the link or button around the effect, if there is one, and the
 * host is found through its child, so a ref passed to this component is left alone.
 */
function useOpen(inner: React.RefObject<HTMLElement | null>) {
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
      step = window.setTimeout(rest, Math.max(0, PRESS_HOLD_MS - (performance.now() - playedAt)));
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
  }, [inner]);
}

/**
 * Technique (G4, G5, G12).
 *
 * The brackets begin back to back in the middle of the word and travel out to its ends. What
 * they have passed is in the second colour: a copy of the word, clipped to the space between
 * them on the same timing, so the edge of the colour is always the bracket itself.
 *
 * Each bracket sits at the end of a box as wide as the word, so half that box is the distance
 * to the middle and nothing is measured. Everything is in ems and moves nothing around it:
 * leave half the type size free on either side, and a little more for a phrase, because the
 * spring overshoots by a share of the distance.
 *
 * They go out on the spring, a little too far and then back against the word, which is the
 * clasp. They come home on the out-curve, since a spring would carry them through each other,
 * and they and the last of the colour fade as they meet.
 *
 * G8: at rest it is the plain word, so give it whatever makes a link look like one on your
 * page. On touch a press plays it. G10: under reduced motion the brackets are already at the
 * ends, and they and the colour fade in.
 */
export function BracketLink({
  children,
  activeClassName = "text-blue-600",
  className,
  ...props
}: BracketLinkProps) {
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner);

  const timing =
    "motion-safe:[transition-duration:calc(420ms-160ms*var(--hui-go))] motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-data-[hui-on]/bracket:ease-[cubic-bezier(0.34,1.4,0.64,1)]";
  const runner = `absolute inset-y-0 -inset-x-[0.26em] block motion-safe:transition-transform ${timing}`;
  const bracket = "absolute -inset-y-[0.04em] block w-[0.2em] border-y-[0.07em] border-current";

  return (
    <span
      {...props}
      className={[
        "group/bracket relative inline-block whitespace-nowrap",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
        "[-webkit-tap-highlight-color:transparent]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span ref={inner} className="block">
        {children}
      </span>
      <span
        aria-hidden="true"
        className={[
          "pointer-events-none absolute inset-0 block select-none [opacity:var(--hui-go)]",
          // Out: there at once. Home: not until the two are nearly together.
          "[transition:opacity_100ms_ease_calc(90ms*(1-var(--hui-go)))] motion-reduce:[transition:opacity_200ms_ease]",
          activeClassName,
        ].join(" ")}
      >
        <span
          className={`block motion-safe:transition-[clip-path] motion-safe:[clip-path:inset(-0.3em_calc(50%-(50%+0.2em)*var(--hui-go)))] ${timing}`}
        >
          {children}
        </span>
        <span className={`${runner} motion-safe:[transform:translateX(calc(50%*(1-var(--hui-go))))]`}>
          <span className={`${bracket} left-0 border-l-[0.07em]`} />
        </span>
        <span className={`${runner} motion-safe:[transform:translateX(calc(-50%*(1-var(--hui-go))))]`}>
          <span className={`${bracket} right-0 border-r-[0.07em]`} />
        </span>
      </span>
    </span>
  );
}
