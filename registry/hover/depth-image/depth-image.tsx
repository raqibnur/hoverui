"use client";

import * as React from "react";

type DepthImageProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the picture is the link, so its own focus moves it.
   * As a `div`, put something focusable in the children for keyboard users.
   */
  as?: "div" | "a";
  /**
   * The picture in cut-out layers, from the back to the front. Each is one `img` or `svg` of
   * the whole frame, transparent where there is nothing. Two are enough: a background, and
   * the subject. Give one of them the `alt`, and the others an empty one.
   */
  layers: React.ReactElement[];
  /**
   * The layer that holds still, counted from 0 at the back. By default the middle one, or the
   * front one of two.
   */
  pivot?: number;
  /** How far the layer furthest from the pivot travels to each side, in px. */
  shift?: number;
};

const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
/** From rest to where the cursor came in: G3's enter band. */
const ARRIVE_MS = 240;
/** Following it: the top of G3's tracking band, because layers have weight. */
const TRACK_MS = 140;
/** Back to rest: G3's release band. */
const RELEASE_MS = 420;
/**
 * How long a finger has to stay before the picture answers. Every scroll that starts here
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** A place in the picture, from -1 to 1 each way. */
type Point = { x: number; y: number };
/** G9: the arrival a keyboard gets. A step to the right, and a little up. */
const FOCUS: Point = { x: 0.75, y: -0.4 };

/**
 * Technique (G4, G5, G12, G14).
 *
 * It is the view that moves, not the picture. Step to the right in front of a real scene while
 * looking at one thing in it: that thing stays put, what is behind it comes along with you, and
 * what is in front goes the other way. So one layer is the pivot, and every other one moves by
 * its distance from it, on opposite sides in opposite directions. Nothing is scaled.
 *
 * The host holds the cursor's place as two custom properties and each layer is one `translate`
 * worked out from them. A layer is larger than the frame by just as much as it can travel, so
 * no edge ever comes into view, and one that never moves is not enlarged at all.
 *
 * G8: at rest it is the finished picture. On touch it follows a finger. `touch-action` leaves
 * vertical swipes to the page and gives sideways ones to the picture; inside something that
 * scrolls sideways, pass `touchAction: "auto"` in `style`, and it answers a press alone.
 * G10: under reduced motion no layer moves. All but the pivot darken a little instead, so the
 * subject still comes forward.
 */
export function DepthImage({
  as = "div",
  layers,
  pivot = Math.ceil((layers.length - 1) / 2),
  shift = 18,
  className,
  children,
  ...props
}: DepthImageProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);
  const focused = React.useRef(false);
  /** The cursor: where it is, and when it came in, so its first stretch runs on the enter band. */
  const cursor = React.useRef<(Point & { since: number }) | null>(null);
  /** A finger, likewise. `since` is 0 while the press is still waiting. */
  const finger = React.useRef<(Point & { since: number }) | null>(null);
  /** The next step of a touch: the wait before it answers, or the hold before it lets go. */
  const step = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  /** Whatever still holds the view: a finger, the cursor, keyboard focus, or nothing. */
  const settle = () => {
    const el = root.current;
    if (!el) return;
    const at = finger.current?.since ? finger.current : cursor.current;
    const to: Point = at ?? (focused.current ? FOCUS : { x: 0, y: 0 });
    const on = Boolean(at) || focused.current;
    const following = at && performance.now() - at.since > ARRIVE_MS;
    el.style.setProperty("--hui-duration", `${following ? TRACK_MS : on ? ARRIVE_MS : RELEASE_MS}ms`);
    el.style.setProperty("--hui-ease", on ? OUT : SPRING);
    el.style.setProperty("--hui-x", to.x.toFixed(3));
    el.style.setProperty("--hui-y", to.y.toFixed(3));
    el.toggleAttribute("data-hui-on", on);
  };

  const locate = (event: React.PointerEvent): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    // Held to the frame, because a finger can slide off the side and still be followed.
    const share = (v: number) => Math.min(1, Math.max(-1, v * 2 - 1));
    return {
      x: share((event.clientX - box.left) / box.width),
      y: share((event.clientY - box.top) / box.height),
    };
  };

  const answerFinger = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    settle();
  };

  const endTouch = (event: React.PointerEvent, cancelled: boolean) => {
    if (event.pointerType !== "touch" || !event.isPrimary || !finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) answerFinger();
    const left = cancelled ? 0 : ARRIVE_MS - (performance.now() - finger.current.since);
    step.current = window.setTimeout(() => {
      finger.current = null;
      settle();
    }, Math.max(0, left));
  };

  const reach = Math.max(pivot, layers.length - 1 - pivot) || 1;

  return (
    <Tag
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: this path is for a cursor. A finger has its own below, on any device.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        cursor.current = { ...locate(event), since: performance.now() };
        settle();
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        const at = event.pointerType === "touch" ? finger.current : cursor.current;
        if (!at || !event.isPrimary) return;
        Object.assign(at, locate(event));
        // While the press is still waiting, this only remembers where the finger has got to.
        if (at !== finger.current || at.since) settle();
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        if (event.pointerType === "touch" || !cursor.current) return;
        cursor.current = null;
        settle();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // Pressing takes over from the keyboard: no focus event follows to say so.
        if (focused.current) {
          focused.current = false;
          settle();
        }
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        finger.current = { ...locate(event), since: 0 };
        step.current = window.setTimeout(answerFinger, PRESS_WAIT_MS);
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
        // G9: a mouse click focuses too, and must not hold the view.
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
        "group/depth relative isolate block overflow-hidden",
        "[-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the picture is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--hui-x": 0,
          "--hui-y": 0,
          "--hui-duration": `${RELEASE_MS}ms`,
          "--hui-ease": SPRING,
          touchAction: "pan-y pinch-zoom",
          ...props.style,
        } as React.CSSProperties
      }
    >
      {layers.map((layer, i) => {
        // Behind the pivot it goes with the cursor, in front of it the other way.
        const travel = Math.round(((pivot - i) / reach) * shift * 100) / 100;
        return (
          <span
            key={i}
            className={[
              "pointer-events-none absolute block *:block *:size-full *:object-cover",
              "motion-safe:[transform:translate(calc(var(--hui-travel)*var(--hui-x)),calc(var(--hui-travel)*var(--hui-y)*0.6))]",
              "motion-safe:[transition:transform_var(--hui-duration)_var(--hui-ease)]",
              travel
                ? "motion-reduce:[transition:filter_200ms_ease] motion-reduce:group-data-[hui-on]/depth:[filter:brightness(0.72)]"
                : "",
            ].join(" ")}
            style={
              { "--hui-travel": `${travel}px`, inset: -Math.abs(travel) } as React.CSSProperties
            }
          >
            {layer}
          </span>
        );
      })}
      {children != null && <span className="relative block size-full">{children}</span>}
    </Tag>
  );
}
