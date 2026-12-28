"use client";

import * as React from "react";

type Point = { x: number; y: number };

type CompassCardProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the card is the link. As a `div`, put something
   * focusable in the children for keyboard users: the needles turn to face it.
   */
  as?: "div" | "a";
  /** Needles across. */
  columns?: number;
  /** Needles down. The field covers the card, so match its shape: 18 by 10 is 9:5. */
  rows?: number;
  /** Where in the field they meet at rest: 0 to 1 across, and 0 to 1 down. */
  rest?: Point;
  /**
   * The lowest they may meet, from 0 to 1 down the field. Set it to where your text starts, and
   * they still gather above the words while the cursor is on them.
   */
  lowest?: number;
  /** Colour of the needles while they follow something. Any CSS colour. */
  activeColor?: string;
  /** Classes for the needles: a text colour, and a mask to fade them out behind your text. */
  needleClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";
/**
 * How long a finger has to stay before the needles answer. Every scroll that starts here
 * begins as a press, and without this each one would set them off.
 */
const PRESS_WAIT_MS = 70;
/** The least time they follow a tap, so that it is seen. */
const PRESS_HOLD_MS = 420;

/** The field's own units: needles 24 apart, and how far the longest reach from their middles. */
const CELL = 24;
const REACH = 8.6;
/** The shortest is a dot. */
const DOT = 0.5;

const held = (value: number, least: number, most: number) => Math.max(least, Math.min(most, value));

/**
 * How far a needle reaches across and down from its middle, when it is `x` and `y` cells from
 * the point they all meet at. Close by, it is long and slants at the point. It shortens with
 * distance, across and down each at their own rate, so the long ones make a cross.
 */
const reach = (x: number, y: number): Point => ({
  // Inside half a cell it goes through upright, or level, so it never jumps from one slant to the other.
  x: REACH * held(x * 2, -1, 1) * held(1 - Math.abs(x) / 6, -0.1, 1) * held(1 - Math.abs(y) / 8, 0.1, 1),
  y: REACH * held(y * 2, -1, 1) * held(1 - Math.abs(y) / 5.5, -0.1, 1) * held(1 - Math.abs(x) / 8, 0.1, 1),
});

const across = (i: number, columns: number) => (i % columns) + 0.5;
const down = (i: number, columns: number) => Math.floor(i / columns) + 0.5;

/** Every needle in one path. */
const draw = (needles: Point[], columns: number) =>
  needles
    .map(({ x, y }, i) => {
      const long = Math.hypot(x, y);
      const [dx, dy] = long < DOT ? [DOT, 0] : [x, y];
      const [cx, cy] = [across(i, columns) * CELL, down(i, columns) * CELL];
      return `M${(cx - dx).toFixed(1)} ${(cy - dy).toFixed(1)}L${(cx + dx).toFixed(1)} ${(cy + dy).toFixed(1)}`;
    })
    .join("");

const meeting = (x: number, y: number, columns: number, rows: number) =>
  Array.from({ length: columns * rows }, (_, i) =>
    reach(across(i, columns) - x * columns, down(i, columns) - y * rows),
  );

/**
 * Technique (G5, G12, G14).
 *
 * Each needle is a weight, not a line with an angle. What pulls on it is a spring, and it is
 * stronger close to the cursor, as a magnet's is: near needles snap round while far ones come
 * late and swing past. Let go, they are only held by where they rest, which is weak, so the
 * whole field wobbles before it is still. That runs on past G3's release band, to about 600ms,
 * on purpose: the wobble is the effect. A transition would give them all one motion.
 *
 * The spring moves how far a needle reaches across and down, so its slant and its length are
 * one motion. The loop writes one path for all of them, and stops when the last has settled.
 *
 * The field is one SVG that covers the card the way `object-fit: cover` would.
 *
 * G8: at rest the needles meet at a point of the card. On touch they follow a finger. `touch-action`
 * leaves vertical swipes to the page and gives sideways ones to the card; inside something that
 * scrolls sideways, pass `touchAction: "auto"` in `style`, and it answers a press alone.
 * G9: they turn to the thing that has keyboard focus. G10: under reduced motion no needle
 * turns, and they only take their colour.
 */
export function CompassCard({
  as = "div",
  columns = 18,
  rows = 10,
  rest: { x: restX, y: restY } = { x: 0.5, y: 0.5 },
  lowest = 1,
  activeColor = "var(--foreground)",
  needleClassName = "text-neutral-500",
  className,
  children,
  ...props
}: CompassCardProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);
  /** What React renders, once. After that the effect below is all that moves a needle. */
  const [first] = React.useState(() => draw(meeting(restX, restY, columns, rows), columns));
  const field = React.useRef<SVGSVGElement>(null);
  const hover = React.useRef<Point | null>(null);
  const focus = React.useRef<Element | null>(null);
  /** A finger that has only just landed, while the press waits. Nothing turns to it yet. */
  const landed = React.useRef<Point | null>(null);
  /** A finger the needles have turned to: where it is, or was, and since when. */
  const finger = React.useRef<(Point & { since: number }) | null>(null);
  /** The next step of a touch: the wait before they turn, or the hold before they let go. */
  const step = React.useRef<number | undefined>(undefined);
  const wake = React.useRef(() => {});
  /** Kept here so that new props carry on from where the needles are. */
  const kept = React.useRef<Point[]>([]);

  React.useEffect(() => {
    const svg = field.current;
    if (!svg) return;
    const path = svg.firstElementChild as SVGPathElement;
    const home = meeting(restX, restY, columns, rows);
    const still = window.matchMedia(REDUCED).matches;
    const needles = home.map((at, i) => ({ ...((!still && kept.current[i]) || at) }));
    kept.current = needles;
    path.setAttribute("d", draw(needles, columns));
    const speed = needles.map(() => ({ x: 0, y: 0 }));
    let frame = 0;
    let last = 0;

    /** What the needles point at, in the field's units. */
    const target = (): Point | null => {
      let at: Point | null = finger.current ?? hover.current;
      if (!at && focus.current) {
        const box = focus.current.getBoundingClientRect();
        at = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      }
      const matrix = at && svg.getScreenCTM();
      return at && matrix ? new DOMPoint(at.x, at.y).matrixTransform(matrix.inverse()) : null;
    };

    const tick = (time: number) => {
      const dt = Math.min(0.032, last ? (time - last) / 1000 : 0.016);
      last = time;
      const to = target();
      let moving = false;
      needles.forEach((needle, i) => {
        let want = home[i];
        let pull = 140;
        let drag = 13;
        if (to) {
          const x = across(i, columns) - to.x / CELL;
          const y = down(i, columns) - Math.min(to.y / CELL, lowest * rows);
          want = reach(x, y);
          pull = 60 + 340 / (1 + Math.hypot(x, y) / 2);
          drag = 1.3 * Math.sqrt(pull);
        }
        for (const way of ["x", "y"] as const) {
          const go = want[way] - needle[way];
          speed[i][way] += (go * pull - speed[i][way] * drag) * dt;
          needle[way] += speed[i][way] * dt;
          if (Math.abs(go) < 0.02 && Math.abs(speed[i][way]) < 0.2) {
            needle[way] = want[way];
            speed[i][way] = 0;
          } else moving = true;
        }
      });
      path.setAttribute("d", draw(needles, columns));
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };

    wake.current = () => {
      const on = Boolean(finger.current || hover.current || focus.current);
      root.current?.toggleAttribute("data-hui-on", on);
      if (!frame && !window.matchMedia(REDUCED).matches) frame = requestAnimationFrame(tick);
    };
    wake.current();
    return () => {
      wake.current = () => {};
      cancelAnimationFrame(frame);
    };
  }, [columns, rows, restX, restY, lowest]);

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  const turnToFinger = () => {
    if (!landed.current) return;
    finger.current = { ...landed.current, since: performance.now() };
    landed.current = null;
    wake.current();
  };

  const endTouch = (event: React.PointerEvent, cancelled: boolean) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!cancelled) turnToFinger();
    landed.current = null;
    const since = finger.current?.since ?? 0;
    const left = cancelled ? 0 : PRESS_HOLD_MS - (performance.now() - since);
    step.current = window.setTimeout(() => {
      finger.current = null;
      wake.current();
    }, Math.max(0, left));
  };

  return (
    <Tag
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: this path is for a cursor. A finger has its own below, on any device.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        hover.current = { x: event.clientX, y: event.clientY };
        wake.current();
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        const at =
          event.pointerType === "touch" ? (landed.current ?? finger.current) : hover.current;
        if (!at || !event.isPrimary) return;
        at.x = event.clientX;
        at.y = event.clientY;
        // While the press is still waiting, this only remembers where the finger has got to.
        if (at !== landed.current) wake.current();
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        if (event.pointerType === "touch" || !hover.current) return;
        hover.current = null;
        wake.current();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // Pressing takes over from the keyboard: no focus event follows to say so.
        if (focus.current) {
          focus.current = null;
          wake.current();
        }
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        landed.current = { x: event.clientX, y: event.clientY };
        step.current = window.setTimeout(turnToFinger, PRESS_WAIT_MS);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        endTouch(event, false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        endTouch(event, true);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: a mouse click focuses too, and must not hold the needles.
        if (!event.target.matches(":focus-visible")) return;
        focus.current = event.target;
        wake.current();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focus.current) return;
        focus.current = null;
        wake.current();
      }}
      className={[
        "group/compass relative isolate block overflow-hidden",
        // A slow finger is a slide here, and not a long press that lifts the link.
        "[-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the card is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ touchAction: "pan-y pinch-zoom", ...props.style }}
    >
      <svg
        ref={field}
        aria-hidden="true"
        viewBox={`0 0 ${columns * CELL} ${rows * CELL}`}
        preserveAspectRatio="xMidYMid slice"
        className={`pointer-events-none absolute inset-0 -z-10 size-full ${needleClassName}`}
      >
        <path
          d={first}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="opacity-80 [transition:stroke_400ms_ease,opacity_400ms_ease] group-data-[hui-on]/compass:opacity-100 group-data-[hui-on]/compass:[stroke:var(--hui-active)] group-data-[hui-on]/compass:[transition-duration:200ms]"
          style={{ "--hui-active": activeColor } as React.CSSProperties}
        />
      </svg>
      {children}
    </Tag>
  );
}
