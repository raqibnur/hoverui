"use client";

import * as React from "react";

type RowFloodProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. `a` when the row is a link. As a `div` it has no keyboard path of
   * its own, so use that only for rows that are not controls.
   */
  as?: "a" | "div";
  /** Layout and padding of the row's content. Applied to both copies, so they line up. */
  rowClassName?: string;
  /** Background and text colour of the flooded row. */
  floodClassName?: string;
};

/** Filling: G3's enter band. */
const FILL_MS = 220;
/**
 * Draining: G3's release band, on the out-curve rather than the spring. An overshoot past
 * empty has nothing to show, so a spring would only look like stopping early.
 */
const DRAIN_MS = 380;
/**
 * How long a finger has to stay before the row answers. Every scroll that starts on a row
 * begins as a press, and without this each one would flash it.
 */
const PRESS_WAIT_MS = 70;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const FULL = "inset(0% 0% 0% 0%)";
/** Empty, with the waterline waiting at one edge or in the middle. */
const EMPTY = {
  top: "inset(0% 0% 100% 0%)",
  bottom: "inset(100% 0% 0% 0%)",
  middle: "inset(50% 0% 50% 0%)",
} as const;
type Edge = keyof typeof EMPTY;

/** Whether nothing of the flood is showing, read from the live value mid-transition. */
const isEmpty = (el: HTMLElement) => {
  const style = getComputedStyle(el);
  if (Number(style.opacity) < 0.05) return true;
  const sides = (style.clipPath.match(/-?[\d.]+(?=%|px)/g) ?? []).map(Number);
  const top = sides[0] ?? 0;
  return top + (sides[2] ?? top) > 99;
};

/**
 * Technique (G5, G12).
 *
 * The flooded row is a second copy of the content in its own colours, laid over the first
 * and revealed with clip-path. That is what puts the change of text colour on the waterline:
 * a letter half covered is half one colour and half the other.
 *
 * The clip is a transition between insets, so any partial state is representable. Leaving
 * half-way through a fill drains from there, toward whichever edge the cursor crossed.
 *
 * The content is rendered twice and the copy is inert, so keep links and buttons out of it
 * and let the row be the control. Colours set inside `children` apply to both copies; use
 * opacity for quieter text and it will follow the flood.
 *
 * G8: at rest the row is a plain, complete row. A finger has no hover, so on touch the
 * press is the effect: the row fills from the edge nearer the finger and drains when it
 * lifts. A quick tap still gets the whole fill. A scroll cancels it.
 */
export function RowFlood({
  as = "a",
  rowClassName = "",
  floodClassName = "bg-black text-white",
  className,
  children,
  ...props
}: RowFloodProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const row = React.useRef<HTMLAnchorElement>(null);
  const flood = React.useRef<HTMLSpanElement>(null);
  /** Hover and focus are held apart so one ending never drains the other. */
  const hovering = React.useRef(false);
  const focused = React.useRef(false);
  /** Set on arrival, until the first move has said which way the pointer was travelling. */
  const arriving = React.useRef(false);
  /** The next step of a touch: the wait before the fill, or the hold before the drain. */
  const step = React.useRef<number | undefined>(undefined);
  /** Where a press will fill from, and when it began to. 0 while it is still waiting. */
  const press = React.useRef<{ edge: Edge; filledAt: number } | null>(null);

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  const fill = (from: Edge) => {
    const el = flood.current;
    if (!el) return;
    // G10: no waterline. The flooded row fades in whole.
    if (window.matchMedia(REDUCED).matches) {
      if (isEmpty(el)) {
        el.style.transition = "none";
        el.style.opacity = "0";
        el.style.clipPath = FULL;
        void el.offsetWidth;
      }
      el.style.transition = "opacity 200ms ease";
      el.style.opacity = "1";
      return;
    }
    // Only move the waterline when nothing is showing. Mid-drain it rises from where it is.
    if (isEmpty(el)) {
      el.style.transition = "none";
      el.style.clipPath = EMPTY[from];
      el.style.opacity = "1";
      void el.offsetWidth;
    }
    el.style.transition = `clip-path ${FILL_MS}ms ${OUT}`;
    el.style.opacity = "1";
    el.style.clipPath = FULL;
  };

  const drain = (to: Edge) => {
    const el = flood.current;
    if (!el) return;
    if (window.matchMedia(REDUCED).matches) {
      el.style.transition = "opacity 200ms ease";
      el.style.opacity = "0";
      return;
    }
    el.style.transition = `clip-path ${DRAIN_MS}ms ${OUT}`;
    el.style.clipPath = EMPTY[to];
  };

  /**
   * The edge a pointer came in over. A quick run down a list is first seen well inside the
   * row, so what it left is asked first: something wholly above means the top edge. Failing
   * that, or on the way out, it is the nearer edge.
   */
  const edgeAt = (clientY: number, from?: EventTarget | null): Edge => {
    const box = row.current?.getBoundingClientRect();
    if (!box) return "top";
    if (from instanceof Element) {
      const other = from.getBoundingClientRect();
      if (other.bottom <= box.top + 1) return "top";
      if (other.top >= box.bottom - 1) return "bottom";
    }
    return clientY < box.top + box.height / 2 ? "top" : "bottom";
  };

  /**
   * G9: focus has a direction too. Tabbing down a list comes from above, so the flood does
   * as well. With nothing to compare against, it opens from the middle.
   */
  const edgeOf = (other: EventTarget | null): Edge => {
    const box = row.current?.getBoundingClientRect();
    if (!box || !(other instanceof Element)) return "middle";
    const from = other.getBoundingClientRect();
    return from.top + from.height / 2 < box.top + box.height / 2 ? "top" : "bottom";
  };

  const startPress = () => {
    if (!press.current) return;
    press.current.filledAt = performance.now();
    fill(press.current.edge);
  };

  const release = (to: Edge) => {
    if (!focused.current && !hovering.current) drain(to);
  };

  const endPress = (clientY: number, cancelled: boolean) => {
    if (!press.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still fills. A
    // scroll was not one.
    if (!press.current.filledAt && !cancelled) startPress();
    const { edge, filledAt } = press.current;
    press.current = null;
    // Drained even if this touch never filled it: a tap just before may have, and this
    // touch took over from its drain. A cancel carries no position, so it goes back the way
    // it came.
    if (cancelled) return release(edge);
    const to = edgeAt(clientY);
    const left = Math.max(0, FILL_MS - (performance.now() - filledAt));
    step.current = window.setTimeout(() => release(to), left);
  };

  return (
    <Tag
      {...props}
      ref={row}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        press.current = { edge: edgeAt(event.clientY), filledAt: 0 };
        step.current = window.setTimeout(startPress, PRESS_WAIT_MS);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (event.isPrimary) endPress(event.clientY, false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        if (event.isPrimary) endPress(event.clientY, true);
      }}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: this path is for a cursor. A finger has its own above, on any device, and one
        // that ends when it lifts.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        hovering.current = true;
        arriving.current = true;
        fill(edgeAt(event.clientY, event.relatedTarget));
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        if (!arriving.current) return;
        arriving.current = false;
        // Coming in from the space around the list there is no row to compare against, and
        // only a move event carries the distance travelled. This one follows the arrival
        // within the same frame, so correcting the edge here is never seen.
        const box = event.currentTarget.getBoundingClientRect();
        const before = event.clientY - event.movementY;
        if (before <= box.top) fill("top");
        else if (before >= box.bottom) fill("bottom");
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        arriving.current = false;
        if (!hovering.current) return;
        hovering.current = false;
        if (!focused.current) drain(edgeAt(event.clientY));
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // A mouse click focuses too, and must not latch the flood on.
        if (!event.currentTarget.matches(":focus-visible")) return;
        focused.current = true;
        if (!hovering.current) fill(edgeOf(event.relatedTarget));
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = false;
        if (!hovering.current) drain(edgeOf(event.relatedTarget));
      }}
      className={[
        // The flood is the answer to a tap, so the browser's own grey flash is not needed.
        "block [-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the row is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ ...props.style, position: "relative" }}
    >
      <span className={`block ${rowClassName}`}>{children}</span>
      <span
        ref={flood}
        aria-hidden="true"
        inert
        className={`block ${rowClassName} ${floodClassName}`}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          clipPath: EMPTY.middle,
        }}
      >
        {children}
      </span>
    </Tag>
  );
}
