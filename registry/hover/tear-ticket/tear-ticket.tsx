"use client";

import * as React from "react";

type TearTicketProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the ticket is the link, so its own focus tears it.
   * As a `div`, put something focusable inside for keyboard users.
   */
  as?: "div" | "a";
  /** The part that tears off, on the right. */
  stub: React.ReactNode;
  /** How far the stub swings open, in degrees. */
  angle?: number;
  /** Paper for both parts: background, text colour, border colour. */
  paperClassName?: string;
  /** Size and padding of the stub. */
  stubClassName?: string;
};

/** Tearing: G3's enter band, on the spring, so the stub swings a little and then hangs. */
const TEAR_MS = 260;
/**
 * Going back: G3's release band, on the out-curve. A spring would swing the stub past closed
 * and through the other half of the ticket.
 */
const CLOSE_MS = 420;
/**
 * How long a finger has to stay before the ticket answers. Every scroll that starts here
 * begins as a press, and without this each one would tear it.
 */
const PRESS_WAIT_MS = 70;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Half of a row of round holes, cut from one side. The two halves meet as whole ones. */
const perforated = (side: "0%" | "100%") => {
  const holes = `radial-gradient(circle at ${side} 50%, transparent 2.2px, #000 2.7px) 0 0 / 100% 9px round`;
  return { mask: holes, WebkitMask: holes };
};

/**
 * Technique (G5, G12).
 *
 * The tear starts at the end of the perforation nearer the cursor, and the stub hangs from
 * the other end. That is one rotation about one of two corners, chosen on the way in. The
 * wedge that opens between the halves is what rotating a straight edge about its end does.
 *
 * The corner is only chosen while the stub is closed. Moving it under an open stub would
 * move the stub, so a ticket entered again half-way through closing opens the way it was.
 *
 * The stub swings outside the ticket's box. At the default angle that is about a seventh of
 * the ticket's height to the side, and a seventh of the stub's width above or below. Leave
 * room for it.
 *
 * G8: at rest it is a whole ticket. On touch the press is the effect: it tears from the end
 * nearer the finger and closes when that lifts. A quick tap gets the whole tear, and a
 * scroll cancels it. G10: under reduced motion the stub is shaded and does not move.
 */
export function TearTicket({
  as = "div",
  stub,
  angle = 8,
  paperClassName = "border-black/10 bg-white text-black",
  stubClassName = "p-4",
  className,
  children,
  ...props
}: TearTicketProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);
  /** Which end the tear is open at. Only changed while the stub is closed. */
  const openAtTop = React.useRef(true);
  const part = React.useRef<HTMLSpanElement>(null);
  /** Hover, focus and a finger are held apart so one ending never closes another's tear. */
  const hovering = React.useRef(false);
  const focused = React.useRef(false);
  /** A finger: which half it is on, and when the ticket tore. 0 while the press still waits. */
  const finger = React.useRef<{ upper: boolean; since: number } | null>(null);
  /** The next step of a touch: the wait before the tear, or the hold before it closes. */
  const step = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  const upperHalf = (clientY: number) => {
    const box = root.current?.getBoundingClientRect();
    return !box || clientY < box.top + box.height / 2;
  };

  const tear = (upper: boolean) => {
    const el = part.current;
    if (!el) return;
    if (window.matchMedia(REDUCED).matches) {
      el.style.transition = "filter 200ms ease";
      el.style.filter = "brightness(0.9)";
      return;
    }
    const closed = Math.abs(new DOMMatrixReadOnly(getComputedStyle(el).transform).b) < 0.002;
    if (closed) {
      openAtTop.current = upper;
      el.style.transition = "none";
      el.style.transformOrigin = upper ? "0% 100%" : "0% 0%";
      void el.offsetWidth;
    }
    el.style.transition = `transform ${TEAR_MS}ms ${SPRING}`;
    el.style.transform = `rotate(${openAtTop.current ? angle : -angle}deg)`;
  };

  /** Closes the ticket, unless something still has it open. */
  const close = () => {
    const el = part.current;
    if (!el || hovering.current || focused.current || finger.current?.since) return;
    el.style.transition = `transform ${CLOSE_MS}ms ${OUT}, filter 200ms ease`;
    el.style.transform = "rotate(0deg)";
    el.style.filter = "";
  };

  const answerFinger = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    tear(finger.current.upper);
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) answerFinger();
    const left = cancelled ? 0 : Math.max(0, TEAR_MS - (performance.now() - finger.current.since));
    step.current = window.setTimeout(() => {
      finger.current = null;
      close();
    }, left);
  };

  return (
    <Tag
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: this path is for a cursor. A finger has its own below, on any device.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        hovering.current = true;
        tear(upperHalf(event.clientY));
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        // A finger leaves the moment it lifts, and is dealt with below.
        if (event.pointerType === "touch" || !hovering.current) return;
        hovering.current = false;
        close();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // Pressing takes over from the keyboard. The browser sends no focus event for it.
        if (focused.current) {
          focused.current = false;
          close();
        }
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        finger.current = { upper: upperHalf(event.clientY), since: 0 };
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
        // G9: the keyboard has no height to give, so it tears from the top. A mouse click
        // focuses too, and must not.
        if (!event.target.matches(":focus-visible")) return;
        focused.current = true;
        tear(true);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = false;
        close();
      }}
      className={[
        "flex [-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the ticket is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ ...props.style, position: "relative" }}
    >
      <span
        className={`block min-w-0 flex-1 rounded-l-[inherit] border border-r-0 ${paperClassName}`}
        style={perforated("100%")}
      >
        {children}
      </span>
      <span
        ref={part}
        className={`block shrink-0 rounded-r-[inherit] border border-l-0 ${paperClassName} ${stubClassName}`}
        style={perforated("0%")}
      >
        {stub}
      </span>
    </Tag>
  );
}
