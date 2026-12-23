"use client";

import * as React from "react";

type SundialCardProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * What the card is. Use `as="a"` when it is a link: keyboard focus then moves the sun.
   * As a `div`, put something focusable inside for keyboard users.
   */
  as?: "div" | "a";
};

type StandingProps = React.ComponentPropsWithoutRef<"span"> & {
  /** Classes for the shadow. Its shape is always the shape of what is standing. */
  shadowClassName?: string;
};

/** Where a shadow falls, for each unit of height: x to the right, y towards the viewer. */
type Fall = { x: number; y: number };

/** Following the cursor: G3's tracking band. */
const TRACK_MS = 120;
/** The sun coming to where the cursor is: G3's enter band. */
const ARRIVE_MS = 240;
/** The sun going back: G3's release band. */
const RELEASE_MS = 420;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

/** At rest the sun is far away, so every shadow falls the same way: mid-morning. */
const MORNING: Fall = { x: 0.7, y: 0.32 };
/** Under keyboard focus: the same day, late in the afternoon. */
const AFTERNOON: Fall = { x: -1.15, y: 0.3 };
/** How high the sun hangs, as a share of the card's height. Lower throws longer shadows. */
const SUN_HEIGHT = 0.7;
/** The longest shadow, for each unit of height. */
const LONGEST = 1.7;

/**
 * How long a finger has to stay before the sun answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const now = () => performance.now();

/**
 * A shadow is the thing itself, laid down about its foot. Written as these two functions and
 * not as one matrix, because they interpolate one by one: a matrix would be taken apart, and
 * a shadow crossing from the front to the back would spin instead of folding flat.
 */
const lay = ({ x, y }: Fall) =>
  `scaleY(${(-y).toFixed(3)}) skewX(${(-Math.atan(x) * (180 / Math.PI)).toFixed(2)}deg)`;

/** The sun is stronger close by, so the shadow deepens as well as moving. */
const lit = (el: HTMLElement, on: boolean) => {
  el.style.opacity = on ? "1" : "0.7";
};

const throwShadow = (el: HTMLElement, fall: Fall, ms: number, ease: string) => {
  el.style.transition = `transform ${ms}ms ${ease}, opacity 240ms ease`;
  el.style.transform = lay(fall);
};

/**
 * Something standing on the card, with its foot at the bottom of its box. Place it with
 * `className`, by its edges: a transform, opacity or z-index on it would keep its shadow in with
 * it, above whatever else is there. It is rendered twice, the second time as its shadow, so give it a picture or a
 * word and nothing that can be clicked. Anything else that fills the card, such as a picture of
 * the ground, needs `-z-20` to be under the shadows.
 */
export function Standing({
  shadowClassName = "opacity-45",
  className,
  children,
  ...props
}: StandingProps) {
  return (
    <span {...props} className={["block", className].filter(Boolean).join(" ")}>
      <span className="relative block size-full">
        <span
          data-hui-shadow=""
          aria-hidden="true"
          // Under everything that stands, not only its own: the card is the stacking context.
          className="pointer-events-none absolute inset-0 -z-10 block select-none"
          style={{ transformOrigin: "50% 100%", transform: lay(MORNING), opacity: 0.7 }}
        >
          <span className={`block size-full [filter:brightness(0)] ${shadowClassName}`}>
            {children}
          </span>
        </span>
        {children}
      </span>
    </span>
  );
}

/**
 * Technique (G5, G12, G14).
 *
 * The cursor is the sun. Nothing on the card moves but the shadows, and each falls away from
 * where the cursor is, from its own foot: so with the sun among them they point outwards in
 * every direction, short when it is close by and long when it is not. That is worked out per
 * thing from two measured points, and written straight to its transform.
 *
 * The feet are measured from the corner of the card when the sun arrives, and again if the
 * card changes size. A scroll moves both together, so it changes nothing.
 *
 * G8: at rest it is morning, which is a finished picture on any device. On touch the sun is
 * under the finger, follows it across, and goes back when it lifts. `touch-action` leaves
 * vertical swipes to the page. Inside something that scrolls sideways, pass
 * `touchAction: "auto"` in `style`, and it answers a press alone.
 *
 * G9: focus has no position to give, so it brings on the afternoon. G10: under reduced motion
 * the shadows stay where they are and deepen.
 */
export function SundialCard({ as = "div", className, children, ...props }: SundialCardProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);
  const feet = React.useRef<{ el: HTMLElement; x: number; y: number }[]>([]);
  const hovering = React.useRef(false);
  const focused = React.useRef(false);
  /** The cursor: where it is, and when it came in, so its first stretch runs on the enter band. */
  const cursor = React.useRef({ x: 0, y: 0, since: 0 });
  /** A finger: where it is, and when the sun answered it. 0 while the press still waits. */
  const finger = React.useRef<{ x: number; y: number; since: number } | null>(null);
  /** The next step of a touch: the wait before it answers, or the hold before it lets go. */
  const step = React.useRef<number | undefined>(undefined);

  const measure = React.useCallback(() => {
    const card = root.current?.getBoundingClientRect();
    if (!card) return;
    feet.current = Array.from(
      root.current!.querySelectorAll<HTMLElement>("[data-hui-shadow]"),
      (el) => {
        // The shadow is transformed, so it is the thing it belongs to that is measured.
        const box = el.parentElement!.getBoundingClientRect();
        return { el, x: box.left + box.width / 2 - card.left, y: box.bottom - card.top };
      },
    );
  }, []);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const resized = new ResizeObserver(measure);
    resized.observe(el);
    return () => {
      resized.disconnect();
      window.clearTimeout(step.current);
    };
  }, [measure]);

  /** Lays every shadow down, each by its own fall. `near` is whether the sun is on the card. */
  const cast = (fall: (foot: Fall) => Fall, ms: number, ease: string, near: boolean) => {
    const still = window.matchMedia(REDUCED).matches;
    for (const { el, x, y } of feet.current) {
      throwShadow(el, still ? MORNING : fall({ x, y }), ms, ease);
      lit(el, near);
    }
  };

  const shine = ({ x, y, since }: { x: number; y: number; since: number }) => {
    const card = root.current?.getBoundingClientRect();
    if (!card) return;
    const height = card.height * SUN_HEIGHT || 1;
    cast(
      (foot) => {
        const fall = { x: (foot.x - (x - card.left)) / height, y: (foot.y - (y - card.top)) / height };
        const over = Math.max(1, Math.hypot(fall.x, fall.y) / LONGEST);
        return { x: fall.x / over, y: fall.y / over };
      },
      now() - since < ARRIVE_MS ? ARRIVE_MS : TRACK_MS,
      OUT,
      true,
    );
  };

  /** Whatever still holds the sun: a finger, the cursor, focus in the afternoon, or morning. */
  const settle = () => {
    if (finger.current?.since) shine(finger.current);
    else if (hovering.current) shine(cursor.current);
    else if (focused.current) cast(() => AFTERNOON, ARRIVE_MS, OUT, true);
    else cast(() => MORNING, RELEASE_MS, SPRING, false);
  };

  const answerFinger = () => {
    if (!finger.current) return;
    finger.current.since = now();
    settle();
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) answerFinger();
    const left = cancelled ? 0 : Math.max(0, ARRIVE_MS - (now() - finger.current.since));
    step.current = window.setTimeout(() => {
      finger.current = null;
      settle();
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
        cursor.current = { x: event.clientX, y: event.clientY, since: now() };
        measure();
        settle();
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        const held =
          event.pointerType === "touch" ? finger.current : hovering.current && cursor.current;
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
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // Pressing takes over from the keyboard. The browser sends no focus event for it.
        if (focused.current) {
          focused.current = false;
          settle();
        }
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        measure();
        finger.current = { x: event.clientX, y: event.clientY, since: 0 };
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
        // A mouse click focuses too, and must not.
        if (!event.target.matches(":focus-visible")) return;
        focused.current = true;
        measure();
        settle();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = false;
        settle();
      }}
      className={[
        "block [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the card is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        touchAction: "pan-y pinch-zoom",
        ...props.style,
        // Pinned after the consumer's style: shadows go under everything, and end at the edge.
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
      }}
      // A link or a picture under a mouse can be picked up and dragged, which would take the sun.
      onDragStart={(event) => {
        props.onDragStart?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </Tag>
  );
}
