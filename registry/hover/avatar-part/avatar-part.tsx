"use client";

import * as React from "react";

type AvatarPartProps = React.ComponentPropsWithoutRef<"ul"> & {
  /** The element to render. Its direct children are the faces, in one overlapping row. */
  as?: "ul" | "ol" | "div";
  /** Space left either side of the face that shows whole, in px. */
  gap?: number;
  /**
   * Called with the place of the face that shows whole, counting from 0, and with `null` when
   * the row closes. Use it to say who that is.
   */
  onChoose?: (index: number | null) => void;
};

/** Moving out of the way: G3's enter band. */
const PART_MS = 240;
/** Coming back: G3's release band, on the spring. */
const RETURN_MS = 420;
/**
 * How long a finger has to stay before anything answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** A quick tap holds the arrangement this long: enough to read a name and what they do. */
const PRESS_HOLD_MS = 1600;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";
/** What each face passes on to the next one along, so the crowd closes up further out. */
const PASSED_ON = 0.6;

/**
 * Technique (G5, G12, G14).
 *
 * The chosen face does not move. Its neighbours are measured, and each side steps away by
 * exactly what overlaps it and the gap. Those further out step less, so the far ones bunch up
 * and the row gives way like a crowd, not like a drawer.
 *
 * Which face is chosen goes by where the faces are at rest. They are moving under the cursor,
 * so asking what it is over would flicker. Coming in, it is the one on top there. After that
 * the chosen face keeps the cursor for as long as it is inside it, since it is now whole.
 *
 * Overlap the faces yourself, with a negative margin, each covering the one before it. The row
 * must not wrap. When it parts it
 * is wider than its box by the overlap and the gap at each end, so leave that much room. The
 * faces' own `transform` and `transition` are written inline while this runs and removed
 * afterwards. Put a face's own effects on an element inside it.
 *
 * G8: at rest it is the row as it was written. On touch the faces part under a press, hand
 * over as the finger slides, and close when it lifts. `touch-action` leaves vertical swipes to
 * the page. Inside something that scrolls sideways, pass `touchAction: "auto"` in `style`, and
 * it answers a press alone. G10: under reduced motion the chosen face comes to the front, by an
 * inline `z-index` that is put back afterwards.
 */
export function AvatarPart({
  as = "ul",
  gap = 4,
  onChoose,
  className,
  children,
  ...props
}: AvatarPartProps) {
  // Narrowed so the spread type-checks. All three accept what a ul does here.
  const Tag = as as "ul";
  const root = React.useRef<HTMLUListElement>(null);
  /** Hover and focus are held apart so one ending never cancels the other. */
  const hovered = React.useRef<HTMLElement | null>(null);
  const focused = React.useRef<HTMLElement | null>(null);
  /** A finger: the item under it, and when that answered. 0 while the press still waits. */
  const finger = React.useRef<{ item: HTMLElement | null; since: number } | null>(null);
  /** The next step of a touch: the wait before it answers, or the hold before it lets go. */
  const step = React.useRef<number | undefined>(undefined);
  const cleanup = React.useRef<number | undefined>(undefined);
  /** What `onChoose` was last told, so it hears of changes and nothing else. */
  const told = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      window.clearTimeout(cleanup.current);
      window.clearTimeout(step.current);
    },
    [],
  );

  const items = () =>
    Array.from(root.current?.children ?? []).filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );

  /** Hidden ones cannot be measured. They are still put back, so only these skip them. */
  const visible = () => items().filter((el) => el.offsetWidth > 0);

  const itemFrom = (target: EventTarget | null) =>
    target instanceof Node ? (items().find((item) => item.contains(target)) ?? null) : null;

  /** The face brought to the front under reduced motion, and the `z-index` it came with. */
  const raised = React.useRef<{ el: HTMLElement; zIndex: string } | null>(null);

  const lower = () => {
    if (raised.current) raised.current.el.style.zIndex = raised.current.zIndex;
    raised.current = null;
  };

  const itemAt = (event: React.PointerEvent, current: HTMLElement | null = null) => {
    const host = root.current;
    if (!host) return null;
    const x = event.clientX - host.getBoundingClientRect().left - host.clientLeft;
    const holds = (el: HTMLElement) => x >= el.offsetLeft && x < el.offsetLeft + el.offsetWidth;
    if (current && holds(current)) return current;
    const onTop = visible().findLast(holds);
    if (onTop) return onTop;
    // Off the end of the row, or in a gap.
    let nearest: HTMLElement | null = null;
    let least = Infinity;
    for (const el of visible()) {
      const away = Math.abs(el.offsetLeft + el.offsetWidth / 2 - x);
      if (away < least) {
        least = away;
        nearest = el;
      }
    }
    return nearest;
  };

  const choose = (chosen: HTMLElement) => {
    window.clearTimeout(cleanup.current);
    // By where they sit and not by document order, so right-to-left rows work too.
    const row = visible().sort((a, b) => a.offsetLeft - b.offsetLeft);
    const at = row.indexOf(chosen);
    if (window.matchMedia(REDUCED).matches) {
      lower();
      const highest = Math.max(...row.map((el) => Number(getComputedStyle(el).zIndex) || 0));
      raised.current = { el: chosen, zIndex: chosen.style.zIndex };
      chosen.style.zIndex = String(highest + 1);
      for (const el of row) {
        el.style.removeProperty("transition");
        el.style.removeProperty("transform");
      }
      return;
    }
    lower();
    const before = row[at - 1];
    const after = row[at + 1];
    const left = before ? before.offsetLeft + before.offsetWidth - chosen.offsetLeft + gap : 0;
    const right = after ? chosen.offsetLeft + chosen.offsetWidth - after.offsetLeft + gap : 0;
    row.forEach((el, i) => {
      const push = i < at ? -Math.max(0, left) : i > at ? Math.max(0, right) : 0;
      const shift = push * PASSED_ON ** (Math.abs(i - at) - 1);
      el.style.transition = `transform ${PART_MS}ms ${OUT}`;
      el.style.transform = `translate3d(${i === at ? 0 : shift.toFixed(2)}px, 0, 0)`;
    });
  };

  const release = () => {
    lower();
    const reduced = window.matchMedia(REDUCED).matches;
    for (const el of items()) {
      el.style.transition = reduced ? "" : `transform ${RETURN_MS}ms ${SPRING}`;
      el.style.transform = reduced ? "" : "translate3d(0px, 0, 0)";
    }
    // Hand the faces back untouched once they have settled (G13).
    window.clearTimeout(cleanup.current);
    cleanup.current = window.setTimeout(() => {
      for (const el of items()) {
        el.style.removeProperty("transition");
        el.style.removeProperty("transform");
      }
    }, RETURN_MS + 50);
  };

  /** Whatever still holds it: a finger, then the cursor, then focus, then nothing. */
  const settle = () => {
    const touched = finger.current?.since ? finger.current.item : null;
    const holder = touched ?? hovered.current ?? focused.current;
    if (holder) choose(holder);
    else release();
    const index = holder ? items().indexOf(holder) : null;
    if (index === told.current) return;
    told.current = index;
    onChoose?.(index);
  };

  const answerFinger = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    settle();
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) answerFinger();
    const left = cancelled
      ? 0
      : Math.max(0, PRESS_HOLD_MS - (performance.now() - finger.current.since));
    step.current = window.setTimeout(() => {
      finger.current = null;
      settle();
    }, left);
  };

  const follow = (event: React.PointerEvent) => {
    if (event.pointerType === "touch") {
      if (!finger.current || !event.isPrimary) return;
      // A touch keeps reporting the element it began on, so the place decides.
      const item = itemAt(event, finger.current.item);
      if (!item || item === finger.current.item) return;
      finger.current.item = item;
      if (finger.current.since) settle();
      return;
    }
    // G7: the rest is for a cursor.
    if (!window.matchMedia(FINE_POINTER).matches) return;
    const item = itemAt(event, hovered.current);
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
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        // A finger leaves the moment it lifts, and has its own ending.
        if (event.pointerType === "touch" || !hovered.current) return;
        hovered.current = null;
        settle();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // Pressing takes over from the keyboard. The browser may send no focus event for it.
        if (focused.current) {
          focused.current = null;
          settle();
        }
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        // A second tap can land while the row is still parted for the first.
        const held = (finger.current?.since ? finger.current.item : null) ?? hovered.current;
        finger.current = { item: itemAt(event, held), since: 0 };
        step.current = window.setTimeout(answerFinger, PRESS_WAIT_MS);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(true);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: a click or tap focuses too, which is not this.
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
      // Each face is its own layer from the start. Without that, one being pressed would jump in
      // front of the rest for as long as the press waits. `:where` lets any class of yours win.
      className={["[:where(&>*)]:relative [:where(&>*)]:z-0", className].filter(Boolean).join(" ")}
      // The faces are measured from this box, and stacked inside it.
      style={{ touchAction: "pan-y pinch-zoom", ...props.style, position: "relative", isolation: "isolate" }}
    >
      {children}
    </Tag>
  );
}
