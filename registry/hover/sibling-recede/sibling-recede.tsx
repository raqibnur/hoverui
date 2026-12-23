"use client";

import * as React from "react";

type SiblingRecedeProps = React.ComponentPropsWithoutRef<"ul"> & {
  /** The element to render. Its direct children are the items. */
  as?: "ul" | "ol" | "div";
  /** How much smaller each step back is. 0.04 is 4% a step. */
  step?: number;
  /** Opacity of the furthest items. Below ~0.6, small text stops being readable. */
  farOpacity?: number;
};

/** Stepping back: G3's enter band. */
const RECEDE_MS = 220;
/** Coming forward again: G3's release band, on the spring. */
const RETURN_MS = 420;
/** The gap between one step of distance and the next, which is the ripple. */
const RIPPLE_MS = 30;
/**
 * How long a finger has to stay before the list answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** A quick tap holds the arrangement this long: the step back, and the ripple's last item. */
const PRESS_HOLD_MS = 280;
/** Distance stops counting here, or a long list would shrink to nothing. */
const FURTHEST = 3;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Technique (G5, G12, G14).
 *
 * Distance is measured, not counted: from the middle of the chosen item to the middle of
 * each other one, in units of the nearest neighbour. A list, a row and a grid therefore all
 * work, and in a grid the corners are further than the sides. Offsets are used rather than
 * screen rectangles, so an item already stepping back is still measured where it belongs.
 *
 * The ripple runs only when the set was at rest. Moving on to another item, or coming back
 * while the set is still returning, retargets every item at once, because a delay there
 * would hold each one still for a moment mid-movement.
 *
 * An item that has stepped back is smaller than its place in the list. Where that leaves the
 * cursor over nothing, the place decides, so running down the very edge still works.
 *
 * The items' own `transform`, `opacity` and `transition` are written inline while this runs
 * and removed afterwards. Put an item's own effects on an element inside it.
 *
 * G8: at rest this is the list exactly as it was written. On touch the item under a finger
 * holds its place while the others step back, sliding sideways hands over to the next, and
 * all of them return when it lifts. `touch-action` leaves vertical swipes to the page, so a
 * vertical list answers a press and not a slide. Inside something that scrolls sideways, pass
 * `touchAction: "auto"` in `style`, and a row answers a press there too.
 */
export function SiblingRecede({
  as = "ul",
  step = 0.04,
  farOpacity = 0.62,
  children,
  ...props
}: SiblingRecedeProps) {
  // Narrowed so the spread type-checks. All three accept what a ul does here.
  const Tag = as as "ul";
  const root = React.useRef<HTMLUListElement>(null);
  /** Hover and focus are held apart so one ending never cancels the other. */
  const hovered = React.useRef<HTMLElement | null>(null);
  const focused = React.useRef<HTMLElement | null>(null);
  /**
   * A finger on the set: the item under it, and when the others stepped back (0 while
   * waiting). Apart from the cursor, which on a touchscreen laptop may be here as well.
   */
  const finger = React.useRef<{ item: HTMLElement | null; since: number } | null>(null);
  /** The next step of a touch: the wait before it answers, or the hold before it lets go. */
  const timer = React.useRef<number | undefined>(undefined);
  const shown = React.useRef<HTMLElement | null>(null);
  /** Nothing chosen and nothing still on its way back. */
  const resting = React.useRef(true);
  const cleanup = React.useRef<number | undefined>(undefined);

  React.useEffect(
    () => () => {
      window.clearTimeout(cleanup.current);
      window.clearTimeout(timer.current);
    },
    [],
  );

  const items = () =>
    Array.from(root.current?.children ?? []).filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );

  const itemFrom = (target: EventTarget | null) =>
    target instanceof Node ? (items().find((item) => item.contains(target)) ?? null) : null;

  /** The item whose place at rest holds this point, whatever size the item is now. */
  const itemAt = (clientX: number, clientY: number) => {
    const host = root.current;
    if (!host) return null;
    const box = host.getBoundingClientRect();
    const x = clientX - box.left - host.clientLeft + host.scrollLeft;
    const y = clientY - box.top - host.clientTop + host.scrollTop;
    return (
      items().find(
        (el) =>
          x >= el.offsetLeft &&
          x < el.offsetLeft + el.offsetWidth &&
          y >= el.offsetTop &&
          y < el.offsetTop + el.offsetHeight,
      ) ?? null
    );
  };

  const choose = (chosen: HTMLElement) => {
    const fromRest = resting.current;
    resting.current = false;
    shown.current = chosen;
    window.clearTimeout(cleanup.current);
    const reduced = window.matchMedia(REDUCED).matches;

    const middle = (el: HTMLElement) => ({
      x: el.offsetLeft + el.offsetWidth / 2,
      y: el.offsetTop + el.offsetHeight / 2,
    });
    const at = middle(chosen);
    const all = items().map((el) => {
      const m = middle(el);
      return { el, gap: Math.hypot(m.x - at.x, m.y - at.y) };
    });
    const nearest = Math.min(...all.filter(({ gap }) => gap > 0).map(({ gap }) => gap));

    for (const { el, gap } of all) {
      const steps = gap === 0 ? 0 : Math.min(FURTHEST, gap / nearest);
      const delay = fromRest && steps > 1 ? Math.round((steps - 1) * RIPPLE_MS) : 0;
      // G10: the ranking survives as opacity. Nothing moves and nothing ripples.
      el.style.transition = reduced
        ? "opacity 200ms ease"
        : `transform ${RECEDE_MS}ms ${OUT} ${delay}ms, opacity ${RECEDE_MS}ms ease ${delay}ms`;
      el.style.transform = reduced ? "" : `scale(${(1 - steps * step).toFixed(4)})`;
      // G9: the item with focus is never faded, even while the cursor holds the set, or its
      // focus ring would fade with it.
      const faded = el === focused.current ? 0 : steps / FURTHEST;
      el.style.opacity = (1 - faded * (1 - farOpacity)).toFixed(3);
    }
  };

  const release = () => {
    if (!shown.current) return;
    shown.current = null;
    const reduced = window.matchMedia(REDUCED).matches;
    for (const el of items()) {
      el.style.transition = reduced
        ? "opacity 200ms ease"
        : `transform ${RETURN_MS}ms ${SPRING}, opacity ${RETURN_MS}ms ease`;
      el.style.transform = reduced ? "" : "scale(1)";
      el.style.opacity = "1";
    }
    // Hand the items back untouched once they have settled.
    window.clearTimeout(cleanup.current);
    cleanup.current = window.setTimeout(() => {
      resting.current = true;
      for (const el of items()) {
        el.style.removeProperty("transition");
        el.style.removeProperty("transform");
        el.style.removeProperty("opacity");
      }
    }, RETURN_MS + 50);
  };

  /** Whatever still holds the set: a finger, then the cursor, then focus, then nothing. */
  const settle = () => {
    const touched = finger.current?.since ? finger.current.item : null;
    const holder = touched ?? hovered.current ?? focused.current;
    if (holder) choose(holder);
    else release();
  };

  const stepBack = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    if (finger.current.item) choose(finger.current.item);
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(timer.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) stepBack();
    const left = cancelled
      ? 0
      : Math.max(0, PRESS_HOLD_MS - (performance.now() - finger.current.since));
    timer.current = window.setTimeout(() => {
      finger.current = null;
      settle();
    }, left);
  };

  const follow = (event: React.PointerEvent) => {
    if (event.pointerType === "touch") {
      if (!finger.current || !event.isPrimary) return;
      // A touch keeps reporting the element it began on, so the place decides.
      const item = itemAt(event.clientX, event.clientY);
      if (!item || item === finger.current.item) return;
      finger.current.item = item;
      if (finger.current.since) choose(item);
      return;
    }
    // G7: the rest is for a cursor.
    if ( !window.matchMedia(FINE_POINTER).matches) return;
    const item = itemFrom(event.target) ?? itemAt(event.clientX, event.clientY);
    // In a gap between items the last one keeps its place, so nothing flickers.
    if (!item || item === hovered.current) return;
    hovered.current = item;
    settle();
  };

  return (
    <Tag
      {...props}
      ref={root}
      onPointerOver={(event) => {
        props.onPointerOver?.(event);
        follow(event);
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        follow(event);
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(timer.current);
        finger.current = { item: itemAt(event.clientX, event.clientY), since: 0 };
        timer.current = window.setTimeout(stepBack, PRESS_WAIT_MS);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(true);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        // A finger leaves the moment it lifts, and has already been dealt with.
        if (event.pointerType === "touch" || !hovered.current) return;
        hovered.current = null;
        settle();
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: a keyboard user gets the same arrangement. A click or tap focuses too, which
        // is not that, and ends whatever arrangement the keyboard had left behind.
        focused.current = event.target.matches(":focus-visible") ? itemFrom(event.target) : null;
        settle();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = null;
        // Moving within the set fires focus next, which would be a second change.
        if (itemFrom(event.relatedTarget)) return;
        settle();
      }}
      // The items are measured from this box.
      style={{ touchAction: "pan-y pinch-zoom", ...props.style, position: "relative" }}
    >
      {children}
    </Tag>
  );
}
