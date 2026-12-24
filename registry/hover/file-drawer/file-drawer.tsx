"use client";

import * as React from "react";

type FileDrawerProps = React.ComponentPropsWithoutRef<"ul"> & {
  /** The element to render. Its direct children are the files, from the back to the front. */
  as?: "ul" | "ol" | "div";
  /** How far the chosen file comes up, in px. */
  rise?: number;
  /** How far the file in front of it tips forward, in degrees. */
  tip?: number;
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
/** A quick tap holds the arrangement this long. */
const PRESS_HOLD_MS = 450;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";
/** What each file passes on to the one in front of it, which has less room to tip into. */
const PASSED_ON = 0.6;

const pose = (up: number, angle: number) =>
  `perspective(900px) translate3d(0, ${up.toFixed(2)}px, 0) rotateX(${angle.toFixed(2)}deg)`;

/**
 * Technique (G5, G12, G14).
 *
 * The files stand one behind the next, and each covers the one behind it but for its tab. The
 * chosen one comes up. Those in front of it tip towards the viewer about their bottom edge,
 * each less than the last, and those behind stay where they are: the same thing a finger
 * does, flicking through a drawer.
 *
 * Which file is chosen goes by where the tabs are at rest. They are moving under the cursor,
 * so asking what it is over would flicker.
 *
 * Overlap the files yourself, with a negative margin, and leave room above the first for it
 * to come up. The files' own `transform` and `transition` are written inline while this runs
 * and removed afterwards. Put a file's own effects on an element inside it.
 *
 * G8: at rest it is a drawer of files with every tab showing. On touch a press brings one up
 * and it goes back when the finger lifts. Not a slide: running down the tabs is how a finger
 * scrolls the page. G10: under reduced motion nothing moves and the other files darken.
 */
export function FileDrawer({
  as = "ul",
  rise = 16,
  tip = 32,
  className,
  children,
  ...props
}: FileDrawerProps) {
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

  /** The frontmost file at this height, with them all standing. */
  const itemAt = (event: React.PointerEvent) => {
    const host = root.current;
    if (!host) return null;
    const y = event.clientY - host.getBoundingClientRect().top - host.clientTop;
    return visible().findLast((el) => y >= el.offsetTop) ?? null;
  };

  const choose = (chosen: HTMLElement) => {
    window.clearTimeout(cleanup.current);
    const files = visible();
    const at = files.indexOf(chosen);
    const reduced = window.matchMedia(REDUCED).matches;
    files.forEach((el, i) => {
      if (reduced) {
        el.style.transition = "filter 200ms ease";
        el.style.transform = "";
        el.style.filter = i === at ? "brightness(1)" : "brightness(0.82)";
        return;
      }
      el.style.filter = "";
      el.style.transformOrigin = "50% 100%";
      el.style.transition = `transform ${PART_MS}ms ${OUT}`;
      el.style.transform = pose(
        i === at ? -rise : 0,
        i > at ? -tip * PASSED_ON ** (i - at - 1) : 0,
      );
    });
  };

  const release = () => {
    const reduced = window.matchMedia(REDUCED).matches;
    for (const el of items()) {
      if (reduced) {
        el.style.transform = "";
        el.style.filter = "brightness(1)";
      } else {
        el.style.filter = "";
        el.style.transition = `transform ${RETURN_MS}ms ${SPRING}`;
        el.style.transform = pose(0, 0);
      }
    }
    // Hand the files back untouched once they have settled (G13).
    window.clearTimeout(cleanup.current);
    cleanup.current = window.setTimeout(() => {
      for (const el of items()) {
        el.style.removeProperty("transition");
        el.style.removeProperty("transform");
        el.style.removeProperty("transform-origin");
        el.style.removeProperty("filter");
      }
    }, RETURN_MS + 50);
  };

  /** Whatever still holds it: a finger, then the cursor, then focus, then nothing. */
  const settle = () => {
    const touched = finger.current?.since ? finger.current.item : null;
    const holder = touched ?? hovered.current ?? focused.current;
    if (holder) choose(holder);
    else release();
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
    if (event.pointerType === "touch") return;
    // G7: the rest is for a cursor.
    if (!window.matchMedia(FINE_POINTER).matches) return;
    const item = itemAt(event);
    // In a gap the last one keeps its place, so nothing flickers.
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
        finger.current = { item: itemAt(event), since: 0 };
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
      // Each file is its own layer from the start. Without that, one being pressed would jump in
      // front of the rest for as long as the press waits. `:where` lets any class of yours win.
      className={["[:where(&>*)]:relative [:where(&>*)]:z-0", className].filter(Boolean).join(" ")}
      // The files are measured from this box, and stacked inside it.
      style={{ ...props.style, position: "relative", isolation: "isolate" }}
    >
      {children}
    </Tag>
  );
}
