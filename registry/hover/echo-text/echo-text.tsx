"use client";

import * as React from "react";

type EchoTextProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** The word, on one line. Short and in large type works best. */
  children: string;
  /** How many outlines there are behind it. */
  echoes?: number;
  /** How far the last one gets, in ems. */
  reach?: number;
  /** What the outlines are filled with: the colour of whatever is behind the word. */
  paper?: string;
};

/** Following the cursor: G3's tracking band, from its near end to its far end. */
const TRACK_MS = 100;
/** The last outline takes this much longer and the others a share of it, so they trail. */
const LAG_MS = 40;
/** Coming out from behind the word: G3's enter band. */
const ARRIVE_MS = 240;
/** Going back in: G3's release band, on the spring. */
const RELEASE_MS = 420;
/**
 * How long a finger has to stay before the echoes answer. Every scroll that starts here begins
 * as a press, and without this each one would set them off.
 */
const PRESS_WAIT_MS = 70;
/** A quick tap keeps them out this long. */
const PRESS_HOLD_MS = 450;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Which way the echoes go when there is no cursor to go away from: down and to the right. */
const ASIDE = { x: 0.8, y: 0.8 };
/** The least a finger sends them, as a share of the furthest. A word is mostly tapped in its middle. */
const LEAST = 0.6;

type Held = { x: number; y: number; since: number };

/**
 * Technique (G5, G12, G14).
 *
 * The outlines are the word again, stacked behind it. The cursor's distance from the middle of
 * the word, as a share of the word's size, is how far they go the other way: far out when it
 * is at an edge, and tucked in when it is in the middle. Each one goes a step further than the
 * one in front and takes a little longer over it, so a sweep across bends the trail.
 *
 * Each outline is filled with the paper colour. That is what lets a near one cover a far one,
 * and it hides the seams inside letters that some fonts draw as overlapping shapes.
 *
 * The listening is done by the link or button around the word, if there is one.
 *
 * G8: at rest it is the word. On touch the echoes come out under a press, go away from a
 * finger as it slides, and go back when it lifts. `touch-action` leaves vertical swipes to the
 * page. Inside something that scrolls sideways, pass `touchAction: "auto"` in `style`, and it
 * answers a press alone. Both belong on the link or button as well, for a finger that starts on
 * its padding. A finger in the middle of the word still sends them some way. G10: under reduced motion they fade in where they are.
 */
export function EchoText({
  children,
  echoes = 4,
  reach = 0.36,
  paper = "Canvas",
  className,
  ...props
}: EchoTextProps) {
  const word = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const host = word.current?.parentElement;
    if (!host) return;
    const control = host.closest<HTMLElement>("a,button,[role=button],summary") ?? host;
    const copies = Array.from(host.querySelectorAll<HTMLElement>("[data-hui-echo]"));
    let step: number | undefined;
    let cleanup: number | undefined;
    let focused = false;
    let cursor: Held | null = null;
    /** Its `since` is 0 while the press is still waiting. */
    let finger: Held | null = null;

    const clear = () => {
      for (const el of copies) {
        el.style.removeProperty("transition");
        el.style.removeProperty("transform");
        el.style.removeProperty("opacity");
      }
    };
    /** Sends the echoes out, or with no `to`, back in. */
    const send = (to: { x: number; y: number } | null, arriving: boolean) => {
      window.clearTimeout(cleanup);
      // Nothing is left on them once they are back in (G13).
      if (!to) cleanup = window.setTimeout(clear, RELEASE_MS + 50);
      const still = window.matchMedia(REDUCED).matches;
      const { x, y } = still ? ASIDE : (to ?? { x: 0, y: 0 });
      for (const el of copies) {
        const depth = Number(el.dataset.huiEcho);
        const far = (depth / copies.length) * reach;
        const track = TRACK_MS + (LAG_MS * depth) / copies.length;
        const ms = !to ? RELEASE_MS : arriving ? ARRIVE_MS : track;
        el.style.transition = still
          ? "opacity 200ms ease"
          : `transform ${ms}ms ${to ? OUT : SPRING}, opacity ${to ? 180 : RELEASE_MS}ms ease`;
        el.style.transform = `translate3d(${(x * far).toFixed(4)}em, ${(y * far).toFixed(4)}em, 0)`;
        el.style.opacity = to ? (1 - (0.7 * (depth - 1)) / copies.length).toFixed(2) : "0";
      }
    };
    const away = (held: Held) => {
      const { x, y, since } = held;
      const box = host.getBoundingClientRect();
      const part = (at: number, start: number, size: number) =>
        Math.max(-1, Math.min(1, (start + size / 2 - at) / (size / 2 || 1)));
      const to = { x: part(x, box.left, box.width), y: part(y, box.top, box.height) };
      const length = Math.hypot(to.x, to.y);
      const short = held === finger && length < LEAST;
      // Too near the middle to have a direction worth keeping.
      const way = short && length < 0.1 ? ASIDE : to;
      const grow = short ? LEAST / Math.hypot(way.x, way.y) : 1;
      send({ x: way.x * grow, y: way.y * grow }, performance.now() - since < ARRIVE_MS);
    };
    /** Whatever still holds them out: a finger, then the cursor, then focus, then nothing. */
    const settle = () => {
      if (finger?.since) away(finger);
      else if (cursor) away(cursor);
      else send(focused ? ASIDE : null, true);
    };
    const answer = () => {
      if (!finger) return;
      finger.since = performance.now();
      settle();
    };

    const enter = (event: PointerEvent) => {
      // G7: this path is for a cursor. A finger has its own below, on any device.
      if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
      cursor = { x: event.clientX, y: event.clientY, since: performance.now() };
      settle();
    };
    const move = (event: PointerEvent) => {
      const held = event.pointerType === "touch" ? finger : cursor;
      if (!held || !event.isPrimary) return;
      held.x = event.clientX;
      held.y = event.clientY;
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
      finger = { x: event.clientX, y: event.clientY, since: 0 };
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
      // G9: a mouse click focuses too, and must not hold them out.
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
  }, [echoes, reach]);

  return (
    <span
      {...props}
      className={[
        "inline-block whitespace-nowrap [-webkit-tap-highlight-color:transparent]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        touchAction: "pan-y pinch-zoom",
        ...props.style,
        // Pinned after the consumer's style: the outlines are stacked behind the word in here.
        position: "relative",
        isolation: "isolate",
      }}
    >
      <span ref={word}>{children}</span>
      {/* The furthest first, so each one covers the one behind it. */}
      {Array.from({ length: echoes }, (_, i) => echoes - i).map((depth) => (
        <span
          key={depth}
          data-hui-echo={depth}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 select-none opacity-0"
          style={{
            // The stroke goes under the fill, so only its outer half is seen.
            WebkitTextStroke: "0.036em currentColor",
            WebkitTextFillColor: paper,
            paintOrder: "stroke fill",
          }}
        >
          {children}
        </span>
      ))}
    </span>
  );
}
