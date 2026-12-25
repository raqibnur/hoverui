"use client";

import * as React from "react";

type CompassCardProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the card is the link. As a `div`, put something
   * focusable in the children for keyboard users: the needles turn to face it.
   */
  as?: "div" | "a";
  /** Needles across and down. The field covers the card, so match its shape: 14 by 8 is 7:4. */
  columns?: number;
  rows?: number;
  /** Where the needles point at rest, in degrees clockwise from straight up. */
  bearing?: number;
  /** Colour of the pointing half while the needles follow something. Any CSS colour. */
  activeColor?: string;
  /** Classes for the needles: a text colour. */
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

/** The field's own units: needles 24 apart. */
const CELL = 24;
const NORTH = "M0-8.5 2 0H-2Z";
const SOUTH = "M0 8.5 2 0H-2Z";

type Point = { x: number; y: number };

/**
 * Technique (G5, G12, G14).
 *
 * Each needle is a weight on a pin, not a line with an angle. The pull on it is a spring, and
 * it is stronger close to the cursor, as a magnet's is: near needles snap round while far ones
 * come late and swing past. Let go, they are only held by the resting bearing, which is weak,
 * so the whole field wobbles before it is still. That runs on past G3's release band, to about
 * 600ms, on purpose: the wobble is the effect. A transition would give them all one motion.
 *
 * They always turn the short way, because what is kept is the angle still to go. The loop
 * writes one rotation a needle, and stops when the last one has settled.
 *
 * The field is one SVG that covers the card the way `object-fit: cover` would.
 *
 * G8: at rest the needles agree on one bearing. On touch they follow a finger. `touch-action`
 * leaves vertical swipes to the page and gives sideways ones to the card; inside something that
 * scrolls sideways, pass `touchAction: "auto"` in `style`, and it answers a press alone.
 * G9: they turn to the thing that has keyboard focus. G10: under reduced motion no needle
 * turns, and the pointing halves only take their colour.
 */
export function CompassCard({
  as = "div",
  columns = 14,
  rows = 8,
  bearing = 30,
  activeColor = "var(--foreground)",
  needleClassName = "text-neutral-500",
  className,
  children,
  ...props
}: CompassCardProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);
  /** What React renders, once. After that the effect below is all that turns a needle. */
  const [first] = React.useState(bearing);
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
  const angles = React.useRef<number[]>([]);

  React.useEffect(() => {
    const svg = field.current;
    if (!svg) return;
    const needles = Array.from(svg.children) as SVGGElement[];
    const still = window.matchMedia(REDUCED).matches;
    const angle = needles.map((_, i) => (still ? bearing : (angles.current[i] ?? bearing)));
    angles.current = angle;
    needles.forEach((needle, i) => {
      needle.style.transform = `rotate(${angle[i].toFixed(1)}deg)`;
    });
    const speed = needles.map(() => 0);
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
        let want = bearing;
        let pull = 140;
        let drag = 13;
        if (to) {
          const x = to.x - ((i % columns) + 0.5) * CELL;
          const y = to.y - (Math.floor(i / columns) + 0.5) * CELL;
          want = (Math.atan2(x, -y) * 180) / Math.PI;
          pull = 60 + 340 / (1 + Math.hypot(x, y) / (CELL * 2));
          drag = 1.3 * Math.sqrt(pull);
        }
        // Between -180 and 180, so it is always the short way round.
        const go = ((((want - angle[i]) % 360) + 540) % 360) - 180;
        speed[i] += (go * pull - speed[i] * drag) * dt;
        angle[i] += speed[i] * dt;
        if (Math.abs(go) < 0.1 && Math.abs(speed[i]) < 1) {
          angle[i] = want;
          speed[i] = 0;
        } else moving = true;
        needle.style.transform = `rotate(${angle[i].toFixed(1)}deg)`;
      });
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
  }, [columns, rows, bearing]);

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
        "[-webkit-tap-highlight-color:transparent]",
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
        fill="currentColor"
        className={`pointer-events-none absolute inset-0 -z-10 size-full ${needleClassName}`}
      >
        {Array.from({ length: columns * rows }, (_, i) => (
          <g
            key={i}
            className="[transform-box:view-box]"
            style={{
              transform: `rotate(${first}deg)`,
              transformOrigin: `${((i % columns) + 0.5) * CELL}px ${(Math.floor(i / columns) + 0.5) * CELL}px`,
            }}
          >
            <g transform={`translate(${((i % columns) + 0.5) * CELL} ${(Math.floor(i / columns) + 0.5) * CELL})`}>
              <path d={SOUTH} opacity="0.3" />
              <path
                d={NORTH}
                className="[transition:fill_400ms_ease] group-data-[hui-on]/compass:[fill:var(--hui-active)] group-data-[hui-on]/compass:[transition-duration:200ms]"
                style={{ "--hui-active": activeColor } as React.CSSProperties}
              />
            </g>
          </g>
        ))}
      </svg>
      {children}
    </Tag>
  );
}
