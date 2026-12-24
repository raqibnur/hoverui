"use client";

import * as React from "react";

type LouvreImageProps = Omit<React.ComponentPropsWithoutRef<"a">, "children"> & {
  /**
   * The element to render. Pass `a` when the picture is the link, so its own focus turns it.
   * As a `div` it has no keyboard path, so use that only for a picture that is not a control.
   */
  as?: "div" | "a";
  /** The picture at rest: one `img` or `svg`. It is rendered once for every slat. */
  front: React.ReactElement;
  /** The picture on the back of the slats. */
  back: React.ReactElement;
  /** How many slats there are. */
  slats?: number;
  /** Classes for what shows between the slats as they turn: a dark colour from the picture. */
  gapClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** Between one slat and the next. */
const STEP_MS = 30;
/** How long the slowest slat takes to turn, before its place in the row is counted. */
const TURN_MS = 420;
/** On touch, how long after the picture is on screen it turns, so it is not missed. */
const SEEN_WAIT_MS = 250;
/** And how long the second picture stays, from when the first slat moves. */
const SEEN_HOLD_MS = 2000;

/**
 * Technique (G5, G12).
 *
 * Each slat is a window on the whole picture, with the same window on the second picture on its
 * back. Turning it is one rotation, and the slats differ only in when they start. The first is
 * at the side the cursor came in by, and the last to go is the last to come back.
 *
 * The delays are only used when the whole row is still. In the middle of a turn they would
 * hold each slat where it was for a moment before it went back, so then they all go at once.
 *
 * Both ways are on the out-curve. A spring would turn each slat past flat and open a gap.
 *
 * G8: at rest it is the first picture, complete. Where there is no hover the slats turn, stay
 * a moment and turn back, once, the first time the picture is on screen. It begins and ends at
 * rest, so one already there when the page loads plays too. G10: under reduced motion the
 * second picture fades in over the first, and nothing plays by itself.
 */
export function LouvreImage({
  as = "div",
  front,
  back,
  slats = 7,
  gapClassName = "bg-neutral-800",
  className,
  ...props
}: LouvreImageProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const inner = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
    const whole = TURN_MS + (slats - 1) * STEP_MS;
    let on = false;
    let changedAt = -whole;
    let hovering = false;
    let focused = false;
    let seen = false;
    let next: number | undefined;

    const sync = (fromRight?: boolean) => {
      const should = hovering || focused || seen;
      if (should === on) return;
      on = should;
      const still = performance.now() - changedAt >= whole;
      changedAt = performance.now();
      host.style.setProperty("--hui-step", still ? `${STEP_MS}ms` : "0ms");
      if (on && still) host.toggleAttribute("data-hui-right", fromRight ?? false);
      host.toggleAttribute("data-hui-on", on);
    };
    const enter = (event: PointerEvent) => {
      // G7: a finger is not a cursor, on any device.
      if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
      hovering = true;
      const box = host.getBoundingClientRect();
      sync(event.clientX > box.left + box.width / 2);
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = false;
      sync();
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, and must not hold it.
      focused = event.target instanceof Element && event.target.matches(":focus-visible");
      sync();
    };
    const blur = () => {
      focused = false;
      sync();
    };
    const down = () => {
      // Pressing takes over from the keyboard. The browser sends no focus event for it.
      focused = false;
      sync();
    };

    let observer: IntersectionObserver | undefined;
    if (
      !window.matchMedia(FINE_POINTER).matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const turn = () => {
        observer?.disconnect();
        seen = true;
        sync();
        next = window.setTimeout(() => {
          seen = false;
          sync();
        }, SEEN_HOLD_MS);
      };
      observer = new IntersectionObserver(
        (entries) => {
          // Cleared on the way out, so one that is only scrolled past keeps its turn.
          window.clearTimeout(next);
          if (entries[entries.length - 1].isIntersecting) next = window.setTimeout(turn, SEEN_WAIT_MS);
        },
        { threshold: 0.6 },
      );
      observer.observe(host);
    }

    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", down);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    return () => {
      observer?.disconnect();
      window.clearTimeout(next);
      host.removeAttribute("data-hui-on");
      host.removeAttribute("data-hui-right");
      host.style.removeProperty("--hui-step");
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
    };
  }, [slats, as]);

  const face = (picture: React.ReactElement, i: number, isBack: boolean) => (
    <span
      // One copy of each picture is enough for a screen reader.
      aria-hidden={i > 0 || undefined}
      className={[
        "absolute inset-0 block overflow-hidden [backface-visibility:hidden]",
        isBack
          ? "motion-safe:[transform:rotateY(180deg)] motion-reduce:[opacity:var(--hui-go)] motion-reduce:[transition:opacity_200ms_ease]"
          : "",
      ].join(" ")}
    >
      <span
        className="absolute inset-y-0 block *:block *:size-full *:object-cover"
        // The whole picture, moved along to this slat's part of it.
        style={{ width: "100cqw", left: `calc(${i} * -100cqw / ${slats})` }}
      >
        {picture}
      </span>
    </span>
  );

  return (
    <Tag
      {...props}
      className={[
        "group/louvre relative isolate block overflow-hidden [container-type:inline-size]",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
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
    >
      {/* What is behind the slats. There from the first turn to the last, and not at rest: Safari
          can paint it before the slats when the picture is scrolled in. */}
      <span
        ref={inner}
        aria-hidden="true"
        className={`absolute inset-px [opacity:var(--hui-go)] ${gapClassName}`}
        style={{
          transition: `opacity 0s calc(${TURN_MS + (slats - 1) * STEP_MS}ms * (1 - var(--hui-go)))`,
        }}
      />
      {Array.from({ length: slats }, (_, i) => (
        <span
          key={i}
          className={[
            "absolute inset-y-0 block",
            "motion-safe:[transform-style:preserve-3d] motion-safe:[transform:perspective(700px)_rotateY(calc(var(--hui-go)*180deg))] motion-safe:group-data-[hui-right]/louvre:[transform:perspective(700px)_rotateY(calc(var(--hui-go)*-180deg))]",
            "motion-safe:[transition:transform_calc(420ms-160ms*var(--hui-go))_cubic-bezier(0.23,1,0.32,1)_calc(var(--hui-i)*var(--hui-step,0ms))]",
            "motion-safe:group-data-[hui-right]/louvre:[transition-delay:calc(var(--hui-j)*var(--hui-step,0ms))]",
          ].join(" ")}
          style={
            {
              "--hui-i": i,
              "--hui-j": slats - 1 - i,
              left: `calc(${i} * 100% / ${slats})`,
              // Half a pixel over the next one, or the joins show as lines on some widths.
              width: `calc(100% / ${slats} + 0.5px)`,
            } as React.CSSProperties
          }
        >
          {face(front, i, false)}
          {face(back, i, true)}
        </span>
      ))}
    </Tag>
  );
}
