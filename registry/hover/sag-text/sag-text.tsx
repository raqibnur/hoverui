"use client";

import * as React from "react";

type SagTextProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** The word, on one line. A string, because it is set letter by letter. */
  children: string;
  /** How far the middle of the word can be pushed down, in ems. */
  depth?: number;
};

/** Following the cursor: G3's tracking band. */
const TRACK_MS = 120;
/** Going down when the cursor first arrives: G3's enter band. */
const ARRIVE_MS = 240;
/** Springing back: G3's release band, on the spring. */
const RELEASE_MS = 420;
/**
 * How long a finger has to stay before the word answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** A quick tap keeps it down this long. */
const PRESS_HOLD_MS = 450;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

type Held = { x: number; since: number };

/** Whole characters, so an accent or an emoji made of several parts is never split. */
const letters = (word: string) =>
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word), (s) => s.segment)
    : Array.from(word);

/**
 * Technique (G5, G12, G14).
 *
 * The word is a string held at both ends. Wherever the cursor is, that is the lowest point, and
 * each side is a quarter of a sine wave up to its end: level at the cursor, steepest where it is
 * held. Every letter goes to its place on that line and leans with the slope there. Near an end
 * there is less string to give, so the word is pushed down less.
 *
 * Where the letters sit is read from the layout, which a transform does not affect, so it is the
 * same however far down they are.
 *
 * The listening is done by the link or button around the word, if there is one. Each letter is
 * its own box, so pairs are not kerned and joined scripts such as Arabic would come apart.
 *
 * G8: at rest it is the word. On touch it sags under a press, follows a finger along, and springs
 * back when that lifts. `touch-action` leaves vertical swipes to the page. Inside something that
 * scrolls sideways, pass `touchAction: "auto"` in `style`, and it answers a press alone. Both
 * belong on the link or button as well, for a finger that starts on its padding.
 *
 * G10: under reduced motion the word stays where it is. The sag says nothing the word does not,
 * so there is nothing to put in its place, and fading the letters would only make them harder
 * to read.
 */
export function SagText({ children, depth = 0.42, className, ...props }: SagTextProps) {
  const line = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const host = line.current?.parentElement;
    if (!host) return;
    const control = host.closest<HTMLElement>("a,button,[role=button],summary") ?? host;
    const boxes = Array.from(host.querySelectorAll<HTMLElement>("[data-hui-letter]"));
    let step: number | undefined;
    let cleanup: number | undefined;
    let focused = false;
    let cursor: Held | null = null;
    /** Its `since` is 0 while the press is still waiting. */
    let finger: Held | null = null;

    const clear = () => {
      for (const el of boxes) {
        el.style.removeProperty("transition");
        el.style.removeProperty("transform");
      }
    };
    /** Pushes the word down at `share` of the way along it. */
    const push = (share: number, ms: number) => {
      window.clearTimeout(cleanup);
      if (window.matchMedia(REDUCED).matches) return clear();
      const width = host.offsetWidth;
      if (!width) return;
      const at = Math.min(0.94, Math.max(0.06, share));
      const low = depth * parseFloat(getComputedStyle(host).fontSize) * Math.sqrt(4 * at * (1 - at));
      // Every place is read before anything is written.
      const middles = boxes.map((el) => (el.offsetLeft + el.offsetWidth / 2) / width);
      boxes.forEach((el, i) => {
        const left = middles[i] <= at;
        const side = left ? at : 1 - at;
        const along = ((left ? middles[i] : 1 - middles[i]) / side) * (Math.PI / 2);
        const slope = ((low * Math.cos(along)) / (side * width)) * (Math.PI / 2) * (left ? 1 : -1);
        el.style.transition = `transform ${ms}ms ${OUT}`;
        el.style.transform = `translate3d(0, ${(low * Math.sin(along)).toFixed(2)}px, 0) rotate(${Math.atan(slope).toFixed(4)}rad)`;
      });
    };
    const release = () => {
      for (const el of boxes) {
        el.style.transition = `transform ${RELEASE_MS}ms ${SPRING}`;
        el.style.transform = "translate3d(0, 0px, 0) rotate(0rad)";
      }
      // Hand the letters back untouched once they have settled (G13).
      window.clearTimeout(cleanup);
      cleanup = window.setTimeout(clear, RELEASE_MS + 50);
    };
    const under = ({ x, since }: Held) => {
      const box = host.getBoundingClientRect();
      push((x - box.left) / (box.width || 1), performance.now() - since < ARRIVE_MS ? ARRIVE_MS : TRACK_MS);
    };
    /** Whatever still holds it down: a finger, then the cursor, then focus, then nothing. */
    const settle = () => {
      if (finger?.since) under(finger);
      else if (cursor) under(cursor);
      else if (focused) push(0.5, ARRIVE_MS);
      else release();
    };
    const answer = () => {
      if (!finger) return;
      finger.since = performance.now();
      settle();
    };

    const enter = (event: PointerEvent) => {
      // G7: this path is for a cursor. A finger has its own below, on any device.
      if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
      cursor = { x: event.clientX, since: performance.now() };
      settle();
    };
    const move = (event: PointerEvent) => {
      const held = event.pointerType === "touch" ? finger : cursor;
      if (!held || !event.isPrimary) return;
      held.x = event.clientX;
      // While a press is still waiting, this only remembers where the finger has got to.
      if (held.since) settle();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !cursor) return;
      cursor = null;
      settle();
    };
    const down = (event: PointerEvent) => {
      // Pressing takes over from the keyboard. The browser sends no focus event for it.
      if (focused) {
        focused = false;
        settle();
      }
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      window.clearTimeout(step);
      finger = { x: event.clientX, since: 0 };
      step = window.setTimeout(answer, PRESS_WAIT_MS);
    };
    const end = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary || !finger) return;
      const cancelled = event.type === "pointercancel";
      window.clearTimeout(step);
      // A tap can be over before the wait is. It was still a press, so it still plays. A
      // scroll was not one.
      if (!finger.since && !cancelled) answer();
      const left = cancelled ? 0 : Math.max(0, PRESS_HOLD_MS - (performance.now() - finger.since));
      step = window.setTimeout(() => {
        finger = null;
        settle();
      }, left);
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, and must not hold it down.
      focused = event.target instanceof Element && event.target.matches(":focus-visible");
      settle();
    };
    const blur = () => {
      if (!focused) return;
      focused = false;
      settle();
    };

    control.addEventListener("pointerenter", enter);
    control.addEventListener("pointermove", move);
    control.addEventListener("pointerleave", leave);
    control.addEventListener("pointerdown", down);
    control.addEventListener("pointerup", end);
    control.addEventListener("pointercancel", end);
    control.addEventListener("focusin", focus);
    control.addEventListener("focusout", blur);
    return () => {
      window.clearTimeout(step);
      window.clearTimeout(cleanup);
      clear();
      control.removeEventListener("pointerenter", enter);
      control.removeEventListener("pointermove", move);
      control.removeEventListener("pointerleave", leave);
      control.removeEventListener("pointerdown", down);
      control.removeEventListener("pointerup", end);
      control.removeEventListener("pointercancel", end);
      control.removeEventListener("focusin", focus);
      control.removeEventListener("focusout", blur);
    };
  }, [children, depth]);

  return (
    <span
      {...props}
      className={[
        "inline-block whitespace-pre [-webkit-tap-highlight-color:transparent]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      // The letters are measured from this box.
      style={{ touchAction: "pan-y pinch-zoom", ...props.style, position: "relative" }}
    >
      {/* The word once, for screen readers. The letters are hidden from them and from copying. */}
      <span className="sr-only">{children}</span>
      <span ref={line} aria-hidden="true" className="select-none">
        {letters(children).map((letter, i) => (
          <span key={i} data-hui-letter className="inline-block">
            {letter}
          </span>
        ))}
      </span>
    </span>
  );
}
