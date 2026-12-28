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
  /**
   * Something short to write in the shadow, such as a number no wider than the thing. The shadow
   * is then a plain shape, as wide as the thing, and always falls in front of it, so that it can
   * be read. It is crisp at the foot and blurs towards its far end. `shadowClassName` colours it.
   */
  written?: React.ReactNode;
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
/** How far a shadow with words in it goes, for each unit of height: to either side, and forwards. */
const WRITTEN = { side: 0.62, least: 0.6, most: 0.8 };
/** The same shape three times, each softer than the last, and each fading into the next from the foot. */
const SOFTER = [
  "[mask-image:linear-gradient(to_top,#000_10%,transparent_45%)]",
  "[mask-image:linear-gradient(to_top,transparent_10%,#000_45%,transparent_85%)] *:blur-[1.5px]",
  "[mask-image:linear-gradient(to_top,transparent_45%,#000_85%)] *:blur-[4px]",
];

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
  // Less so where there is something to read.
  el.style.opacity = on ? "1" : el.dataset.huiShadow ? "0.88" : "0.7";
};

/** One thing standing: its shadow, its foot, its size, and what is written in the shadow. */
type Foot = {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
  words: HTMLElement | null;
  /** The height of the words, and how far either way they may go and still be on the card. */
  tall: number;
  room: [left: number, right: number];
};

/** Holds a fall to where its words can be read. */
const readable = ({ x, y }: Fall): Fall => ({
  x: Math.max(-WRITTEN.side, Math.min(WRITTEN.side, x)),
  y: Math.max(WRITTEN.least, Math.min(WRITTEN.most, y)),
});

/** Puts the words near the far end of a shadow. They go with it, and are not squashed by it. */
const placeWords = ({ words, h, tall, room }: Foot, { x, y }: Fall, ms: number, ease: string) => {
  if (!words) return;
  const down = Math.max(tall * 0.9, y * h - tall * 1.05);
  const across = Math.max(room[0], Math.min(room[1], (x / y) * down));
  words.style.transition = `transform ${ms}ms ${ease}`;
  words.style.transform = `translate3d(${across.toFixed(1)}px,${down.toFixed(1)}px,0) skewX(${(Math.atan(x) * 26).toFixed(2)}deg)`;
  words.style.opacity = "1";
};

const throwShadow = (el: HTMLElement, fall: Fall, ms: number, ease: string) => {
  el.style.transition = `transform ${ms}ms ${ease}, opacity 240ms ease`;
  el.style.transform = lay(fall);
};

/** Lays every shadow down, each by its own fall. `near` is whether the sun is on the card. */
const cast = (feet: Foot[], fall: (foot: Fall) => Fall, ms: number, ease: string, near: boolean) => {
  const still = window.matchMedia(REDUCED).matches;
  for (const foot of feet) {
    const free = still ? MORNING : fall(foot);
    const to = foot.words ? readable(free) : free;
    throwShadow(foot.el, to, ms, ease);
    placeWords(foot, to, ms, ease);
    lit(foot.el, near);
  }
};

/**
 * Something standing on the card, with its foot at the bottom of its box. Place it with
 * `className`, by its edges: a transform, opacity or z-index on it would keep its shadow in with
 * it, above whatever else is there. It is rendered twice, the second time as its shadow, so give it a picture or a
 * word and nothing that can be clicked. Anything else that fills the card, such as a picture of
 * the ground, needs `-z-20` to be under the shadows.
 */
export function Standing({
  written,
  shadowClassName = written ? "bg-black/15" : "opacity-45",
  className,
  children,
  ...props
}: StandingProps) {
  return (
    <span {...props} className={["block", className].filter(Boolean).join(" ")}>
      <span className="relative block size-full">
        <span
          data-hui-shadow={written ? "written" : ""}
          aria-hidden="true"
          // Under everything that stands, not only its own: the card is the stacking context.
          className="pointer-events-none absolute inset-0 -z-10 block select-none"
          style={{
            transformOrigin: "50% 100%",
            transform: lay(written ? readable(MORNING) : MORNING),
            opacity: written ? 0.88 : 0.7,
          }}
        >
          {written ? (
            SOFTER.map((step) => (
              // The mask is on a larger box than the shape, or it would cut the blur off at the sides.
              <span key={step} className={`absolute -inset-3 block ${step}`}>
                <span className={`absolute inset-3 block ${shadowClassName}`} />
              </span>
            ))
          ) : (
            <span className={`block size-full [filter:brightness(0)] ${shadowClassName}`}>{children}</span>
          )}
        </span>
        {written ? (
          // Over every shadow, and still under everything that stands. Shown once it is placed.
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 -z-[5] block size-0 select-none opacity-0"
          >
            <span data-hui-words="" className="absolute block w-max [translate:-50%_-50%]">
              {written}
            </span>
          </span>
        ) : null}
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
 * thing from two measured points, and written straight to its transform. A shadow with something
 * written in it is held in front, where it can be read, and the words are moved along with it.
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
  const feet = React.useRef<Foot[]>([]);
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
        const words = el.parentElement!.querySelector<HTMLElement>("[data-hui-words]");
        return {
          el,
          x: box.left + box.width / 2 - card.left,
          y: box.bottom - card.top,
          w: box.width,
          h: box.height || 1,
          words: words?.parentElement ?? null,
          tall: words?.offsetHeight ?? 0,
          room: [
            card.left - box.left - box.width / 2 + (words?.offsetWidth ?? 0) / 2 + 8,
            card.right - box.right + box.width / 2 - (words?.offsetWidth ?? 0) / 2 - 8,
          ],
        };
      },
    );
  }, []);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const resized = new ResizeObserver(() => {
      measure();
      // The words are placed in px, so at rest they are put where they go again.
      if (hovering.current || focused.current || finger.current) return;
      cast(feet.current, () => MORNING, 0, OUT, false);
    });
    resized.observe(el);
    return () => {
      resized.disconnect();
      window.clearTimeout(step.current);
    };
  }, [measure]);

  const shine = ({ x, y, since }: { x: number; y: number; since: number }) => {
    const card = root.current?.getBoundingClientRect();
    if (!card) return;
    const height = card.height * SUN_HEIGHT || 1;
    cast(
      feet.current,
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
    else if (focused.current) cast(feet.current, () => AFTERNOON, ARRIVE_MS, OUT, true);
    else cast(feet.current, () => MORNING, RELEASE_MS, SPRING, false);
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
