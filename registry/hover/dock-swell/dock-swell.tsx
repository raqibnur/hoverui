"use client";

import * as React from "react";

type DockSwellProps = React.ComponentPropsWithoutRef<"div"> & {
  /** The element to render. Its direct children are the items, in one row. */
  as?: "div" | "ul" | "nav";
  /**
   * How strong the swell is before the row is held to its width. At 1 the item under the
   * cursor ends up about half as big again in a row of seven.
   */
  strength?: number;
  /** How far the swell reaches either side, in item widths. */
  reach?: number;
};

/** Following the cursor: G3's tracking band. */
const TRACK_MS = 120;
/** The first moments after arriving, while the swell rises: G3's enter band. */
const RISE_MS = 220;
/** Flattening out: G3's release band, on the spring. */
const RELEASE_MS = 420;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Technique (G5, G12, G14).
 *
 * Each item gets a weight from a bell curve around the cursor. The weights are then scaled
 * so the widths still add up to what they did at rest, and the items are laid end to end
 * again with their original gaps. So the near ones grow, the far ones give way, and the row
 * occupies the same box throughout. All of it is transforms, so nothing around it moves.
 *
 * Positions are read as layout offsets, which transforms do not affect. The row is measured
 * where it rests however swollen it is at the time. Items are laid out by where they sit
 * and not by their order in the document, so right-to-left and reversed rows work too.
 *
 * The items' own `transform` and `transition` are written inline. Put an item's own effects
 * on an element inside it. The row must not wrap.
 *
 * G8: at rest, and always on touch, it is an even row.
 */
export function DockSwell({
  as = "div",
  strength = 1,
  reach = 1.2,
  children,
  ...props
}: DockSwellProps) {
  // Narrowed so the spread type-checks. All three accept what a div does here.
  const Tag = as as "div";
  const root = React.useRef<HTMLDivElement>(null);
  const hovering = React.useRef(false);
  const focused = React.useRef<HTMLElement | null>(null);
  /** When the pointer came in, so the swell rises on the enter band and then tracks. */
  const entered = React.useRef(0);
  /** Where the cursor last was, so a change of focus can redraw the swell around it. */
  const cursor = React.useRef(0);
  const cleanup = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(cleanup.current), []);

  const items = () =>
    Array.from(root.current?.children ?? []).filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );

  /** Raise the swell at `x`, measured from the row's own left edge. */
  const swell = (x: number, ms: number) => {
    window.clearTimeout(cleanup.current);
    const row = items()
      .map((el) => ({ el, left: el.offsetLeft, width: el.offsetWidth }))
      // Hidden items take no part, or they would count toward the average width.
      .filter(({ width }) => width > 0)
      .sort((a, b) => a.left - b.left);
    const total = row.reduce((sum, item) => sum + item.width, 0);
    if (total === 0) return;

    // G10: the bell becomes light rather than size.
    const reduced = window.matchMedia(REDUCED).matches;
    const spread = (total / row.length) * reach;
    const bell = row.map(({ left, width }) => {
      const away = (left + width / 2 - x) / spread;
      return Math.exp(-away * away);
    });
    if (reduced) {
      row.forEach(({ el }, i) => {
        el.style.transition = "opacity 200ms ease";
        el.style.transform = "";
        // The item with focus is never faded, or its focus ring would fade with it.
        el.style.opacity = el === focused.current ? "1" : (0.6 + 0.4 * bell[i]).toFixed(3);
      });
      return;
    }

    const weights = bell.map((b) => 1 + strength * b);
    const held = total / row.reduce((sum, item, i) => sum + item.width * weights[i], 0);
    // How far the items so far have grown or shrunk in total, and so where the next begins.
    let shift = 0;
    row.forEach(({ el, width }, i) => {
      const scale = weights[i] * held;
      const change = width * (scale - 1);
      const offset = shift + change / 2;
      shift += change;
      el.style.transition = `transform ${ms}ms ${OUT}`;
      el.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`;
    });
  };

  const flatten = () => {
    const reduced = window.matchMedia(REDUCED).matches;
    for (const el of items()) {
      el.style.transition = reduced ? "opacity 200ms ease" : `transform ${RELEASE_MS}ms ${SPRING}`;
      el.style.transform = reduced ? "" : "translate3d(0px, 0, 0) scale(1)";
      el.style.opacity = "";
    }
    // Hand the items back untouched once they have settled (G13).
    window.clearTimeout(cleanup.current);
    cleanup.current = window.setTimeout(() => {
      for (const el of items()) {
        el.style.removeProperty("transition");
        el.style.removeProperty("transform");
      }
    }, RELEASE_MS + 50);
  };

  const itemFrom = (target: EventTarget | null) =>
    target instanceof Node ? (items().find((item) => item.contains(target)) ?? null) : null;

  /** Whatever still holds the swell: the cursor first, then focus, then nothing. */
  const settle = () => {
    const item = focused.current;
    if (hovering.current) swell(cursor.current, TRACK_MS);
    else if (item) swell(item.offsetLeft + item.offsetWidth / 2, RISE_MS);
    else flatten();
  };

  const follow = (event: React.PointerEvent) => {
    const el = root.current;
    if (!el) return;
    const arriving = event.timeStamp - entered.current < RISE_MS;
    cursor.current = event.clientX - el.getBoundingClientRect().left - el.clientLeft;
    swell(cursor.current, arriving ? RISE_MS : TRACK_MS);
  };

  return (
    <Tag
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: a tap must not swell the row, on a touchscreen laptop either.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        hovering.current = true;
        entered.current = event.timeStamp;
        follow(event);
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        if (hovering.current) follow(event);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        if (!hovering.current) return;
        hovering.current = false;
        settle();
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: the swell centres on the focused item. A click or tap focuses too, which is
        // not that, and flattens whatever swell the keyboard had left behind.
        focused.current = event.target.matches(":focus-visible") ? itemFrom(event.target) : null;
        settle();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = null;
        // Moving along the row fires focus next, which would be a second change.
        if (itemFrom(event.relatedTarget)) return;
        settle();
      }}
      // The items are measured from this box.
      style={{ ...props.style, position: "relative" }}
    >
      {children}
    </Tag>
  );
}
