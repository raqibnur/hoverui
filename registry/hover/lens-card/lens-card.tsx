"use client";

import * as React from "react";

type LensCardProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the card itself is the link, so its own focus
   * drives the lens. As a `div`, put something focusable inside for keyboard users, and give
   * it `relative z-10`: the lens is drawn over `children`, and would cover its label.
   */
  as?: "div" | "a";
  /**
   * The second image. It is laid over the card at exactly the card's size, so it lines up
   * with `children` when both fill the box the same way. Hidden from assistive technology:
   * describe both images in the text or `alt` of the first.
   */
  under: React.ReactNode;
  /** Radius of the open lens in px. */
  radius?: number;
  /** Where the lens waits, as fractions of the card's width and height. */
  home?: { x: number; y: number };
};

const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
/** Crossing from home to the cursor: G3's enter band. */
const ARRIVE_MS = 220;
/** Following the cursor: the top of G3's tracking band, because the lag is the material. */
const TRACK_MS = 140;
/** Drifting home: G3's release band. */
const RELEASE_MS = 420;
/**
 * How long a finger has to stay before the lens answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** How far the lens closes while it waits. */
const CLOSED = 0.72;

const ARMED =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Technique (G5, G12, G14).
 *
 * The lens is a window that moves, with its contents moved back by the same amount, so the
 * second image never leaves its place. Both use one transition, which is what keeps them
 * cancelling on every frame. Moving a mask instead would repaint the image each frame.
 *
 * The aperture works the same way: the window scales and the contents scale by the inverse.
 * Those two are not exact opposites mid-flight, and the image swells about three percent as
 * the lens opens. That is kept. It reads as glass focusing.
 *
 * Position is written in percent of the card, so a resize needs no measuring.
 *
 * G8: the lens rests on the card, small and open, on every device. On touch it comes to a
 * finger, follows it across, and drifts home when it lifts. `touch-action` leaves vertical
 * swipes to the page and gives sideways ones to the card. Inside something that scrolls
 * sideways, pass `touchAction: "auto"` in `style`, and it answers a press alone.
 * G10: under reduced motion neither cursor nor finger moves the lens. Keyboard focus still opens it
 * at the centre, with no transition.
 */
export function LensCard({
  as = "div",
  under,
  radius = 92,
  home = { x: 0.7, y: 0.44 },
  className,
  children,
  ...props
}: LensCardProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);
  const hovering = React.useRef(false);
  const focused = React.useRef(false);
  /** The cursor: where it is, and when it came in, so its first stretch runs on the enter band. */
  const cursor = React.useRef({ x: 0, y: 0, since: 0 });
  /**
   * A finger on the card: where it is, and when the effect rose under it (0 while waiting).
   * Apart from the cursor, which on a touchscreen laptop may be resting here as well.
   */
  const finger = React.useRef<{ x: number; y: number; since: number } | null>(null);
  /** The next step of a touch: the wait before it answers, or the hold before it lets go. */
  const step = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  const homeX = `${((home.x - 0.5) * 100).toFixed(2)}%`;
  const homeY = `${((home.y - 0.5) * 100).toFixed(2)}%`;

  const move = (x: string, y: string, scale: number, ms: number, ease: string) => {
    const el = root.current;
    if (!el) return;
    el.style.setProperty("--hui-duration", `${ms}ms`);
    el.style.setProperty("--hui-ease", ease);
    el.style.setProperty("--hui-x", x);
    el.style.setProperty("--hui-y", y);
    el.style.setProperty("--hui-scale", String(scale));
  };

  const follow = (at: { x: number; y: number; since: number }) => {
    const el = root.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    // Held to the card, because a finger can slide off the side and still be followed.
    const share = (v: number) => (Math.min(1, Math.max(0, v)) - 0.5) * 100;
    const x = share((at.x - box.left) / box.width);
    const y = share((at.y - box.top) / box.height);
    const arriving = performance.now() - at.since < ARRIVE_MS;
    move(`${x.toFixed(2)}%`, `${y.toFixed(2)}%`, 1, arriving ? ARRIVE_MS : TRACK_MS, OUT);
  };

  /** Whatever still holds the lens: a finger, the cursor, focus in the middle, or home. */
  const settle = () => {
    if (finger.current?.since) follow(finger.current);
    else if (hovering.current) follow(cursor.current);
    else if (focused.current) move("0%", "0%", 1, ARRIVE_MS, OUT);
    else move(homeX, homeY, CLOSED, RELEASE_MS, SPRING);
  };

  const comeToFinger = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    settle();
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) comeToFinger();
    const left = cancelled
      ? 0
      : Math.max(0, ARRIVE_MS - (performance.now() - finger.current.since));
    step.current = window.setTimeout(() => {
      finger.current = null;
      settle();
    }, left);
  };

  const moving =
    "[transition:transform_var(--hui-duration)_var(--hui-ease)] motion-reduce:[transition:none]";

  return (
    <Tag
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: this path is for a cursor. A finger has its own below, on any device.
        if (event.pointerType === "touch" || !window.matchMedia(ARMED).matches) return;
        hovering.current = true;
        cursor.current = { x: event.clientX, y: event.clientY, since: performance.now() };
        settle();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        if (window.matchMedia(REDUCED).matches) return;
        finger.current = { x: event.clientX, y: event.clientY, since: 0 };
        step.current = window.setTimeout(comeToFinger, PRESS_WAIT_MS);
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
        const held = event.pointerType === "touch" ? finger.current : hovering.current && cursor.current;
        if (!held || !event.isPrimary) return;
        held.x = event.clientX;
        held.y = event.clientY;
        // While the press is still waiting, this only remembers where the finger has got to.
        if (held !== finger.current || held.since) settle();
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        // A finger leaves the moment it lifts, and has already been dealt with.
        if (event.pointerType === "touch" || !hovering.current) return;
        hovering.current = false;
        settle();
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: from the card or anything in it. A mouse click focuses too, and must not.
        if (!event.target.matches(":focus-visible")) return;
        focused.current = true;
        settle();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = false;
        settle();
      }}
      className={[
        "block [-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the card is itself the pressable thing. `:active` also matches a
        // plain div under the mouse, and a card that is not a control should not press.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--hui-x": homeX,
          "--hui-y": homeY,
          "--hui-scale": CLOSED,
          "--hui-duration": `${RELEASE_MS}ms`,
          "--hui-ease": SPRING,
          touchAction: "pan-y pinch-zoom",
          ...props.style,
          // Pinned after the consumer's style: the lens is placed against this box and has
          // to be cut off at its edge.
          position: "relative",
          isolation: "isolate",
          overflow: "hidden",
        } as React.CSSProperties
      }
    >
      {children}
      {/* The window. The card's own size, so a percentage here is a percentage of the card. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 block [transform:translate(var(--hui-x),var(--hui-y))] ${moving}`}
      >
        {/* The aperture, larger than the card by a radius so the lens is never cropped. */}
        <span
          className={`absolute block [transform:scale(var(--hui-scale))] ${moving}`}
          style={{
            inset: -radius,
            // Mostly clear, then a long fall-off. A hard stop would read as a hole.
            maskImage: `radial-gradient(circle ${radius}px at center, #000 58%, transparent 100%)`,
            WebkitMaskImage: `radial-gradient(circle ${radius}px at center, #000 58%, transparent 100%)`,
          }}
        >
          <span
            className={`absolute inset-0 block [transform:scale(calc(1/var(--hui-scale)))] ${moving}`}
          >
            <span
              className={`absolute block *:size-full *:object-cover [transform:translate(calc(-1*var(--hui-x)),calc(-1*var(--hui-y)))] ${moving}`}
              style={{ inset: radius }}
            >
              {under}
            </span>
          </span>
        </span>
      </span>
    </Tag>
  );
}
