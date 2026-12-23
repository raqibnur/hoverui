"use client";

import * as React from "react";

type ScrubImageProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the image is the link, so its own focus plays the
   * frames. A `div` has no keyboard path, so use that only for an image that is not a control.
   * The frames are pictures: nothing inside one can be clicked or focused.
   */
  as?: "div" | "a";
  /** The frames, first to last, one child each. Around 12 to 24 reads as movement. */
  children: React.ReactNode;
  /** Which frame it rests on, counted from 0. Describe the sequence in this one's `alt`. */
  rest?: number;
};

/** Riffling to the frame where the cursor came in, or to the last for the keyboard: G3's enter. */
const ARRIVE_MS = 220;
/** Keeping up with the cursor: G3's tracking band. */
const TRACK_MS = 120;
/** Riffling back to the resting frame: G3's release band. */
const RELEASE_MS = 420;
/**
 * How long a finger has to stay before the frames answer. Every scroll that starts here
 * begins as a press, and without this each one would set them off.
 */
const PRESS_WAIT_MS = 70;

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const now = () => performance.now();

/**
 * Technique (G5, G12, G14).
 *
 * Every frame is stacked in place and exactly one is opaque. The position across the image
 * names a frame, and the stack riffles to it: the frames in between are shown on the way,
 * as pages are when a thumb runs down a flipbook. That is what makes coming in from the far
 * side, or letting go, look like the same sequence and not a cut.
 *
 * The playhead is a number moved in requestAnimationFrame. A new target starts from wherever
 * it has got to, so it is interruptible at any frame. There is no crossfade: two half-shown
 * frames are a double exposure, not movement.
 *
 * G8: the resting frame is a finished picture. On touch the frames follow a finger across and
 * riffle back when it lifts. `touch-action` leaves vertical swipes to the page; inside
 * something that scrolls sideways, pass `touchAction: "auto"` in `style`, and it answers a
 * press alone.
 *
 * G10: under reduced motion nothing riffles. The frame under the hand is shown at once, so
 * the pictures can still be reached and none of them moves by itself.
 */
export function ScrubImage({ as = "div", rest = 0, className, children, ...props }: ScrubImageProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const frames = React.Children.toArray(children);
  const last = Math.max(0, frames.length - 1);
  const home = Math.min(last, Math.max(0, rest));

  const root = React.useRef<HTMLAnchorElement>(null);
  /** Where the playhead is, between frames as well as on them. */
  const playhead = React.useRef(home);
  /** The running loop, 0 when none is; when it last painted; and what it is doing. */
  const raf = React.useRef(0);
  const painted = React.useRef(0);
  const run = React.useRef({ from: home, to: home, ms: 0, even: false, start: 0 });
  const hovering = React.useRef(false);
  const focused = React.useRef(false);
  /** The cursor: where it is, and when it came in, so its first stretch runs on the enter band. */
  const cursor = React.useRef({ x: 0, since: 0 });
  /** A finger: where it is, and when the frames answered it. 0 while the press still waits. */
  const finger = React.useRef<{ x: number; since: number } | null>(null);
  /** The next step of a touch: the wait before it answers, or the hold before it lets go. */
  const step = React.useRef<number | undefined>(undefined);

  React.useEffect(
    () => () => {
      window.clearTimeout(step.current);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    },
    [],
  );

  const show = React.useCallback((at: number) => {
    playhead.current = at;
    const stack = root.current?.children;
    if (!stack) return;
    for (let i = 0; i < stack.length; i++) {
      (stack[i] as HTMLElement).style.opacity = i === Math.round(at) ? "1" : "0";
    }
  }, []);

  const halt = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  };

  const riffle = (to: number, ms: number, even = false) => {
    if (window.matchMedia(REDUCED).matches) {
      halt();
      return show(to);
    }
    // A move only changes where the running loop is headed. Restarting the loop on each one
    // would never let it get anywhere, because a moving cursor sends one every frame.
    run.current = { from: playhead.current, to, ms, even, start: raf.current ? painted.current : now() };
    if (raf.current) return;
    const tick = () => {
      painted.current = now();
      const { from, to, ms, even, start } = run.current;
      const t = Math.min(1, (painted.current - start) / ms);
      // The quintic is G2's out-curve, worked out by hand. Even is for riffling home: easing
      // would start faster than the screen can draw, and drop the frames it is there to show.
      show(from + (to - from) * (even ? t : 1 - (1 - t) ** 5));
      raf.current = t < 1 ? requestAnimationFrame(tick) : 0;
    };
    // The move that comes with an enter lands before the first frame, and starts from here.
    painted.current = now();
    raf.current = requestAnimationFrame(tick);
  };

  const follow = ({ x, since }: { x: number; since: number }) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    // Held to the image, because a finger can slide off the side and still be followed.
    const share = Math.min(1, Math.max(0, (x - box.left) / box.width));
    const frame = Math.min(last, Math.floor(share * frames.length));
    riffle(frame, now() - since < ARRIVE_MS ? ARRIVE_MS : TRACK_MS);
  };

  /** Whatever still holds the playhead: a finger, the cursor, focus at the end, or home. */
  const settle = () => {
    if (finger.current?.since) follow(finger.current);
    else if (hovering.current) follow(cursor.current);
    else if (focused.current) riffle(last, ARRIVE_MS);
    else riffle(home, RELEASE_MS, true);
  };

  const resettle = React.useRef(settle);
  React.useLayoutEffect(() => {
    resettle.current = settle;
  });

  // Frames or `rest` changed: put the playhead somewhere that still exists, and carry on.
  React.useLayoutEffect(() => {
    halt();
    const held = hovering.current || focused.current || finger.current?.since;
    show(held ? Math.min(last, playhead.current) : home);
    if (held) resettle.current();
  }, [home, last, show]);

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
        cursor.current = { x: event.clientX, since: now() };
        settle();
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        const held =
          event.pointerType === "touch" ? finger.current : hovering.current && cursor.current;
        if (!held || !event.isPrimary) return;
        held.x = event.clientX;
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
        finger.current = { x: event.clientX, since: 0 };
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
        // G9: the keyboard has no position to give, so it plays them through and stays on the
        // last. A mouse click focuses too, and must not.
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
        "block select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the image is itself the pressable thing.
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
        // Pinned after the consumer's style: the frames are stacked inside this box.
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
      }}
      // A link or an image under a mouse can be picked up and dragged, which ends the scrub.
      draggable={false}
      onDragStart={(event) => {
        props.onDragStart?.(event);
        event.preventDefault();
      }}
    >
      {frames.map((frame, i) => (
        <span
          key={i}
          aria-hidden={i === home ? undefined : true}
          className="pointer-events-none absolute inset-0 block *:size-full *:object-cover"
          style={{ opacity: i === home ? 1 : 0 }}
        >
          {frame}
        </span>
      ))}
    </Tag>
  );
}
