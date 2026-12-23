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
/** How far the lens closes while it waits. */
const CLOSED = 0.72;

const ARMED =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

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
 * G8: the lens rests on the card, small and open, on every device. The second image is
 * therefore visible without a cursor, and a phone shows the finished idea.
 * G10: under reduced motion the pointer never moves the lens. Keyboard focus still opens it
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
  /** When the pointer came in, so the first stretch runs on the enter band. */
  const entered = React.useRef(0);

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

  const follow = (event: React.PointerEvent) => {
    const el = root.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - 0.5) * 100;
    const y = ((event.clientY - box.top) / box.height - 0.5) * 100;
    const arriving = event.timeStamp - entered.current < ARRIVE_MS;
    move(`${x.toFixed(2)}%`, `${y.toFixed(2)}%`, 1, arriving ? ARRIVE_MS : TRACK_MS, OUT);
  };

  /** Focus opens the lens in the middle; otherwise it goes home. */
  const settle = () => {
    if (focused.current) move("0%", "0%", 1, ARRIVE_MS, OUT);
    else move(homeX, homeY, CLOSED, RELEASE_MS, SPRING);
  };

  const moving =
    "[transition:transform_var(--hui-duration)_var(--hui-ease)] motion-reduce:[transition:none]";

  return (
    <Tag
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        if (!window.matchMedia(ARMED).matches) return;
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
        // G9: from the card or anything in it. A mouse click focuses too, and must not.
        if (!event.target.matches(":focus-visible")) return;
        focused.current = true;
        if (!hovering.current) settle();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = false;
        if (!hovering.current) settle();
      }}
      className={[
        "block",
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
