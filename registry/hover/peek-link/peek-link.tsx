"use client";

import * as React from "react";

type PeekLinkProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * What the link shows: an `<img>`, or anything that can fill a box. Decorative by
   * contract, so it is hidden from assistive technology and the label must stand alone.
   */
  peek: React.ReactNode;
  /** Width of the peek in px. */
  peekWidth?: number;
  /** Aspect ratio of the peek, as CSS writes it. */
  peekRatio?: string;
  /** Classes for the frame around the peek: radius, border, shadow. */
  peekClassName?: string;
  /** The most it will lean, in degrees. Past ~14 it reads as spinning, not as drag. */
  maxLean?: number;
};

const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
/** Top of G3's tracking band: the image should trail the hand, not sit on it. */
const TRACK = `transform 140ms ${OUT}`;
const ENTER = `transform 220ms ${OUT}, opacity 220ms ease`;
const LEAN = `transform 140ms ${OUT}, opacity 220ms ease`;
const UPRIGHT = `transform 420ms ${SPRING}, opacity 220ms ease`;
const LEAVE = `transform 420ms ${SPRING}, opacity 350ms ease`;

/** Gap between the cursor and the nearest edge of the image, in px. */
const GAP = 18;
/** Smallest distance from the sides of the viewport, in px. */
const MARGIN = 12;
/** Pointer speed, in px per ms, that produces the full lean. */
const FULL_SPEED = 1.6;
/** With no movement for this long the hand has stopped, and the image swings upright. */
const STILL_MS = 70;

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Technique (G5, G12, G14).
 *
 * Two nested elements, because they obey different clocks. The outer one carries position
 * and trails the cursor; the inner one carries lean, scale and opacity. One element with
 * one transition would have to give up either the lag or the slow swing back.
 *
 * The lean pivots on the edge nearest the cursor, as if the image were held there. The far
 * edge drags behind, so moving right tips the top to the left. That is the difference
 * between something being carried and something rotating.
 *
 * G8: with no hover there is nothing to reveal later, so the same element rests in the
 * line of text as a small thumbnail.
 *
 * The image is positioned inside the link, so an ancestor with `overflow: hidden` clips it.
 */
export function PeekLink({
  peek,
  peekWidth = 220,
  peekRatio = "4 / 3",
  peekClassName = "rounded-lg",
  maxLean = 11,
  className,
  children,
  ...props
}: PeekLinkProps) {
  const link = React.useRef<HTMLAnchorElement>(null);
  const carrier = React.useRef<HTMLSpanElement>(null);
  const card = React.useRef<HTMLSpanElement>(null);
  /** Everything about the gesture. None of it renders, so none of it is state (G14). */
  const hand = React.useRef({ hovering: false, focused: false, below: false, x: 0, at: 0, speed: 0 });
  const stopped = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(stopped.current), []);

  /** Put the image off a point in the viewport, on whichever side has room for it. */
  const carry = (clientX: number, clientY: number) => {
    const host = link.current;
    const el = carrier.current;
    if (!host || !el) return;
    const box = host.getBoundingClientRect();
    const half = el.offsetWidth / 2;
    const width = document.documentElement.clientWidth;
    // Where the image is wider than the viewport allows, the centre is the least bad place.
    const x =
      width < (half + MARGIN) * 2
        ? width / 2
        : Math.min(width - half - MARGIN, Math.max(half + MARGIN, clientX));
    const y = hand.current.below ? clientY + GAP : clientY - GAP - el.offsetHeight;
    el.style.transform = `translate3d(${(x - half - box.left).toFixed(2)}px, ${(y - box.top).toFixed(2)}px, 0)`;
  };

  const show = (clientX: number, clientY: number, below?: boolean) => {
    const el = carrier.current;
    const face = card.current;
    if (!el || !face) return;
    const arriving = Number(getComputedStyle(face).opacity) < 0.05;
    // The side is chosen once per visit, so it cannot flip mid-gesture. The exception is
    // coming to rest, where the caller has measured the link and says which side is clear.
    if (arriving || below !== undefined) {
      hand.current.below = below ?? clientY - GAP - el.offsetHeight < MARGIN;
      face.style.transformOrigin = hand.current.below ? "50% 0%" : "50% 100%";
    }
    if (arriving) {
      // It appears where the cursor is. Travelling in from the last exit would be a lie.
      el.style.transition = "none";
      carry(clientX, clientY);
      void el.offsetWidth;
    }
    // Above any image still fading out, whichever order the links come in.
    el.style.zIndex = "50";
    const reduced = window.matchMedia(REDUCED).matches;
    el.style.transition = reduced ? "none" : TRACK;
    carry(clientX, clientY);
    // G10: under reduced motion it still appears, at full size and by opacity alone.
    face.style.transition = reduced ? "opacity 200ms ease" : ENTER;
    face.style.transform = "rotate(0deg) scale(1)";
    face.style.opacity = "1";
  };

  const hide = () => {
    const face = card.current;
    if (!face) return;
    window.clearTimeout(stopped.current);
    if (carrier.current) carrier.current.style.zIndex = "49";
    const reduced = window.matchMedia(REDUCED).matches;
    face.style.transition = reduced ? "opacity 200ms ease" : LEAVE;
    if (!reduced) face.style.transform = "rotate(0deg) scale(0.96)";
    face.style.opacity = "0";
  };

  /** Centred on the link and clear of its label: where it goes with no cursor to follow. */
  const showAtRest = () => {
    const box = link.current?.getBoundingClientRect();
    const height = carrier.current?.offsetHeight ?? 0;
    if (!box) return;
    // The same test show() makes, so the edge of the link chosen here faces the image.
    const below = box.top + GAP / 2 - GAP - height < MARGIN;
    show(box.left + box.width / 2, below ? box.bottom - GAP / 2 : box.top + GAP / 2, below);
  };

  const enter = (event: React.PointerEvent) => {
    // G7: with no real hover the image is already resting in the text.
    if (!window.matchMedia(FINE_POINTER).matches) return;
    hand.current.hovering = true;
    hand.current.x = event.clientX;
    hand.current.at = event.timeStamp;
    hand.current.speed = 0;
    if (window.matchMedia(REDUCED).matches) showAtRest();
    else show(event.clientX, event.clientY);
  };

  const move = (event: React.PointerEvent) => {
    const h = hand.current;
    const el = carrier.current;
    const face = card.current;
    if (!h.hovering || !el || !face) return;
    // G7 and G10: no tracking work at all under reduced motion.
    if (window.matchMedia(REDUCED).matches) return;
    el.style.transition = TRACK;
    carry(event.clientX, event.clientY);

    const elapsed = event.timeStamp - h.at;
    if (elapsed > 0) {
      // Smoothed, because a single pair of samples is mostly noise and would make it shake.
      h.speed += ((event.clientX - h.x) / elapsed - h.speed) * 0.35;
      h.x = event.clientX;
      h.at = event.timeStamp;
      const pull = Math.max(-1, Math.min(1, h.speed / FULL_SPEED));
      const lean = pull * maxLean * (h.below ? 1 : -1);
      face.style.transition = LEAN;
      face.style.transform = `rotate(${lean.toFixed(2)}deg) scale(1)`;
    }

    window.clearTimeout(stopped.current);
    stopped.current = window.setTimeout(() => {
      h.speed = 0;
      face.style.transition = UPRIGHT;
      face.style.transform = "rotate(0deg) scale(1)";
    }, STILL_MS);
  };

  return (
    <a
      {...props}
      ref={link}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        enter(event);
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        move(event);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        if (!hand.current.hovering) return;
        hand.current.hovering = false;
        if (hand.current.focused) {
          window.clearTimeout(stopped.current);
          showAtRest();
        } else hide();
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: the keyboard gets the image at rest, clear of the label. A click must not.
        if (!event.currentTarget.matches(":focus-visible")) return;
        if (!window.matchMedia(FINE_POINTER).matches) return;
        hand.current.focused = true;
        // A frame later, because the browser scrolls a focused link into view after this
        // event, and which side has room depends on where the link ends up.
        requestAnimationFrame(() => {
          if (hand.current.focused && !hand.current.hovering) showAtRest();
        });
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!hand.current.focused) return;
        hand.current.focused = false;
        if (!hand.current.hovering) hide();
      }}
      className={[
        "group/peek",
        "focus-visible:outline-none focus-visible:ring-2",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ ...props.style, position: "relative" }}
    >
      {/*
       * The two layouts sit in exclusive media queries, so neither has to outrank the other
       * (G16). The second is the exact complement of the first: `pointer-coarse` is not,
       * since a pen reports a fine pointer and no hover.
       */}
      <span
        ref={carrier}
        aria-hidden="true"
        className={[
          "pointer-events-none",
          "[@media(hover:hover)_and_(pointer:fine)]:absolute [@media(hover:hover)_and_(pointer:fine)]:left-0 [@media(hover:hover)_and_(pointer:fine)]:top-0 [@media(hover:hover)_and_(pointer:fine)]:z-50 [@media(hover:hover)_and_(pointer:fine)]:block [@media(hover:hover)_and_(pointer:fine)]:w-[var(--hui-peek)]",
          "[@media_not_all_and_(hover:hover)_and_(pointer:fine)]:mr-[0.5em] [@media_not_all_and_(hover:hover)_and_(pointer:fine)]:inline-block [@media_not_all_and_(hover:hover)_and_(pointer:fine)]:w-[2.4em] [@media_not_all_and_(hover:hover)_and_(pointer:fine)]:align-middle",
        ].join(" ")}
        style={{ "--hui-peek": `${peekWidth}px` } as React.CSSProperties}
      >
        <span
          ref={card}
          className={[
            "block overflow-hidden *:size-full *:object-cover",
            // G6: it waits at 0.96, so it grows into place rather than popping.
            "[@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:[transform:rotate(0deg)_scale(0.96)]",
            peekClassName,
          ].join(" ")}
          style={{ aspectRatio: peekRatio }}
        >
          {peek}
        </span>
      </span>
      {/*
       * G11: the press moves the label, not the link, or it would drag the image along.
       * An inline-block does not receive its parent's underline, so it inherits one.
       */}
      <span className="inline-block [text-decoration:inherit] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] group-active/peek:[transform:scale(0.97)]">
        {children}
      </span>
    </a>
  );
}
