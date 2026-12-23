"use client";

import * as React from "react";

type GlideHighlightProps = React.ComponentPropsWithoutRef<"nav"> & {
  /** The element to render. `nav` for navigation, `div` for anything else. */
  as?: "nav" | "div";
  /** The axis the items run along. It decides which two edges stretch. */
  orientation?: "horizontal" | "vertical";
  /** What counts as an item. Matched inside the container. */
  itemSelector?: string;
  /**
   * Classes for the highlight. Give it a background. Borders and shadows are clipped away,
   * because the highlight's shape is a clip rather than a box.
   */
  highlightClassName?: string;
};

/** The edge facing the destination: G3's enter band, so the response is immediate. */
const LEAD_MS = 220;
/** The edge behind it: G3's release band. The gap between the two is the stretch. */
const TRAIL_MS = 380;
/** Going home to the current item, both edges are slower by the same 40ms (G4). */
const HOME_MS = 40;
/**
 * How long a finger has to stay before the highlight answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
/**
 * The spring overshoots by about 5% of the distance, and it overshoots into the item. Over
 * a short hop that is the gathering; over a long one it would eat the item. Past this many
 * px the trailing edge lands on the out-curve instead.
 */
const SPRING_REACH = 160;

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Far enough past the box that a layer's unused edge, and its corners, never show. */
const BEYOND = -9999;

type Box = { top: number; right: number; bottom: number; left: number };

const inset = (b: Box, radius: string) =>
  `inset(${b.top.toFixed(2)}px ${b.right.toFixed(2)}px ${b.bottom.toFixed(2)}px ${b.left.toFixed(2)}px round ${radius})`;

/**
 * The item's box inside the host, from layout rather than from the screen. Items scale down
 * while pressed, and a click is exactly when aria-current moves, so a measurement that
 * included transforms would settle the highlight slightly small.
 */
const boxOf = (item: HTMLElement, host: HTMLElement): Box => {
  let left = item.offsetLeft;
  let top = item.offsetTop;
  let parent = item.offsetParent as HTMLElement | null;
  while (parent && parent !== host) {
    left += parent.offsetLeft + parent.clientLeft;
    top += parent.offsetTop + parent.clientTop;
    parent = parent.offsetParent as HTMLElement | null;
  }
  return {
    top,
    left,
    right: host.clientWidth - left - item.offsetWidth,
    bottom: host.clientHeight - top - item.offsetHeight,
  };
};

/** The item marked with aria-current, which is where the highlight lives at rest. */
const currentItem = (root: HTMLElement, selector: string) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector)).find((el) => {
    const value = el.getAttribute("aria-current");
    return value !== null && value !== "false";
  }) ?? null;

/**
 * Technique (G5, G12).
 *
 * The highlight is the intersection of two full-size layers. The outer one is clipped at
 * the start edge and runs far past the end; the inner one is clipped at the end edge and
 * runs far past the start. Where they overlap is a rounded shape whose two edges can be
 * transitioned independently, so one can lead and the other can trail. Scaling one element
 * would distort its corners, and animating left and width would animate layout.
 *
 * Both are transitions, so sweeping along the row retargets each edge from wherever it is.
 *
 * G8: with an `aria-current` item the highlight rests there on every device. Without one
 * there is no highlight at rest, and the items must look finished on their own. On touch it
 * comes to the item under a finger, goes with it along the row, and returns home when it
 * lifts. `touch-action` leaves vertical swipes to the page, so in a vertical list it answers
 * a press and not a slide. If the row itself scrolls sideways, or sits in something that
 * does, pass `touchAction: "auto"` in `style`, and it answers a press there too.
 */
export function GlideHighlight({
  as = "nav",
  orientation = "horizontal",
  itemSelector = "a, button",
  highlightClassName = "bg-[color-mix(in_oklab,currentColor_12%,transparent)]",
  className,
  children,
  ...props
}: GlideHighlightProps) {
  const Tag = as as "nav";
  const root = React.useRef<HTMLElement>(null);
  const outer = React.useRef<HTMLSpanElement>(null);
  const inner = React.useRef<HTMLSpanElement>(null);
  /** Hover and focus are held apart so one ending never cancels the other. */
  const hovered = React.useRef<HTMLElement | null>(null);
  const focused = React.useRef<HTMLElement | null>(null);
  /**
   * A finger on the row: the item under it, and when the highlight set off for it (0 while
   * waiting). Apart from the cursor, which on a touchscreen laptop may be here as well.
   */
  const finger = React.useRef<{ item: HTMLElement | null; since: number } | null>(null);
  /** The next step of a touch: the wait before it answers, or the hold before it lets go. */
  const step = React.useRef<number | undefined>(undefined);
  /** Position along the axis of the last target, to tell which edge leads. */
  const last = React.useRef(0);
  /** The shape last asked for, so a measurement that changes nothing can be ignored. */
  const asked = React.useRef<string | null>(null);

  const place = React.useCallback(
    (item: HTMLElement | null, how: "glide" | "home" | "jump") => {
      const host = root.current;
      const a = outer.current;
      const b = inner.current;
      if (!host || !a || !b) return;

      // Nothing to rest on: fade out. clip-path stays in the list, because dropping it would
      // cancel a glide still in flight and snap that edge to its target.
      if (!item) {
        if (how === "jump" && asked.current === "") return;
        asked.current = "";
        a.style.transition = how === "jump" ? "none" : `clip-path ${TRAIL_MS}ms ${OUT}, opacity 350ms ease`;
        a.style.opacity = "0";
        return;
      }

      const box = boxOf(item, host);
      const radius = getComputedStyle(item).borderRadius;
      // A ResizeObserver also fires when it starts watching, which would otherwise cut short
      // whatever glide is under way by jumping to where it was already going.
      const shape = inset(box, radius);
      if (how === "jump" && asked.current === shape) return;
      asked.current = shape;
      const across = orientation === "horizontal";
      const position = across ? box.left : box.top;
      const forward = position >= last.current;
      const far = Math.abs(position - last.current) > SPRING_REACH;
      last.current = position;

      const commit = (grow: number) => {
        const g = {
          top: box.top + grow,
          right: box.right + grow,
          bottom: box.bottom + grow,
          left: box.left + grow,
        };
        a.style.clipPath = inset(across ? { ...g, right: BEYOND } : { ...g, bottom: BEYOND }, radius);
        b.style.clipPath = inset(across ? { ...g, left: BEYOND } : { ...g, top: BEYOND }, radius);
      };

      const still = how === "jump" || window.matchMedia(REDUCED).matches;
      const hidden = Number(getComputedStyle(a).opacity) < 0.05;

      // G10: no travel. The highlight is simply on the new item, and only opacity eases.
      if (still) {
        b.style.transition = "none";
        a.style.transition = how === "jump" ? "none" : "opacity 200ms ease";
        commit(0);
        a.style.opacity = "1";
        return;
      }

      // G6: with nothing on screen there is nowhere to travel from, so it arrives where it
      // is needed, from two pixels smaller rather than from nothing.
      if (hidden) {
        a.style.transition = "none";
        b.style.transition = "none";
        commit(2);
        void a.offsetWidth;
        a.style.transition = `clip-path ${LEAD_MS}ms ${OUT}, opacity ${LEAD_MS}ms ease`;
        b.style.transition = `clip-path ${LEAD_MS}ms ${OUT}`;
        commit(0);
        a.style.opacity = "1";
        return;
      }

      const slower = how === "home" ? HOME_MS : 0;
      const lead = `clip-path ${LEAD_MS + slower}ms ${OUT}`;
      const trail = `clip-path ${TRAIL_MS + slower}ms ${far ? OUT : SPRING}`;
      a.style.transition = `${forward ? trail : lead}, opacity ${LEAD_MS}ms ease`;
      b.style.transition = forward ? lead : trail;
      commit(0);
      a.style.opacity = "1";
    },
    [orientation],
  );

  /** Wherever the highlight should be now: under a finger, the cursor, on focus, or home. */
  const settle = React.useCallback(
    (how: "home" | "jump") => {
      const host = root.current;
      if (!host) return;
      const touched = finger.current?.since ? finger.current.item : null;
      place(
        touched ?? hovered.current ?? focused.current ?? currentItem(host, itemSelector),
        how,
      );
    },
    [itemSelector, place],
  );

  // Rest on the current item, and follow it when a route change moves the attribute, or
  // when a late font or a new label resizes any item. None of this runs at pointer frequency (G14).
  React.useEffect(() => {
    const host = root.current;
    if (!host) return;
    settle("jump");
    const resize = new ResizeObserver(() => settle("jump"));
    const watch = () => {
      resize.observe(host);
      host.querySelectorAll(itemSelector).forEach((item) => resize.observe(item));
    };
    watch();
    const mutation = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) watch();
      if (hovered.current && !host.contains(hovered.current)) hovered.current = null;
      if (focused.current && !host.contains(focused.current)) focused.current = null;
      if (finger.current?.item && !host.contains(finger.current.item)) finger.current.item = null;
      settle("home");
    });
    mutation.observe(host, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-current"],
    });
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, [itemSelector, settle]);

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  const itemFrom = (target: EventTarget | null) => {
    const item = target instanceof Element ? target.closest<HTMLElement>(itemSelector) : null;
    return item && root.current?.contains(item) ? item : null;
  };

  const goToFinger = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    if (finger.current.item) place(finger.current.item, "glide");
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) goToFinger();
    const left = cancelled
      ? 0
      : Math.max(0, TRAIL_MS - (performance.now() - finger.current.since));
    step.current = window.setTimeout(() => {
      finger.current = null;
      settle("home");
    }, left);
  };

  return (
    <Tag
      {...props}
      ref={root}
      onPointerOver={(event) => {
        props.onPointerOver?.(event);
        // G7: a tap fires pointerover too, and has its own path below. Reduced motion is not
        // part of this check, because there it still moves, without travel.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        const item = itemFrom(event.target);
        // Between items the highlight waits where it is, so crossing a gap never flickers.
        if (!item || item === hovered.current) return;
        hovered.current = item;
        if (!finger.current) place(item, "glide");
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        finger.current = { item: itemFrom(event.target), since: 0 };
        step.current = window.setTimeout(goToFinger, PRESS_WAIT_MS);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(true);
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        if (event.pointerType !== "touch" || !event.isPrimary || !finger.current) return;
        // A touch keeps reporting the element it began on, so ask what is under it now.
        // Between items, and off the row, the last one keeps the highlight.
        const item = itemFrom(document.elementFromPoint(event.clientX, event.clientY));
        if (!item || item === finger.current.item) return;
        finger.current.item = item;
        if (finger.current.since) place(item, "glide");
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        // A finger leaves the moment it lifts, and has already been dealt with.
        if (event.pointerType === "touch" || !hovered.current) return;
        hovered.current = null;
        settle("home");
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        const item = itemFrom(event.target);
        // G9: the keyboard gets the arrival. A mouse click focuses too, and must not.
        if (!item || !event.target.matches(":focus-visible")) return;
        focused.current = item;
        if (!hovered.current && !finger.current) place(item, "glide");
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = null;
        // Moving to a sibling fires focus next, which would be a second change of target.
        if (event.relatedTarget && itemFrom(event.relatedTarget)) return;
        settle("home");
      }}
      className={className}
      style={{
        touchAction: "pan-y pinch-zoom",
        ...props.style,
        // Pinned after the consumer's style: the highlight is measured against this box and
        // sits behind the items inside its stacking context.
        position: "relative",
        isolation: "isolate",
      }}
    >
      <span
        ref={outer}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, zIndex: -1, opacity: 0, pointerEvents: "none" }}
      >
        <span
          ref={inner}
          className={highlightClassName}
          style={{ position: "absolute", inset: 0 }}
        />
      </span>
      {children}
    </Tag>
  );
}
