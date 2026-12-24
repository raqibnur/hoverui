"use client";

import * as React from "react";

type HingeCardProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the card is the link, so its own focus opens it.
   * As a `div`, put something focusable on the cover for keyboard users, and keep it out of the
   * outer third on either side: under reduced motion that part of the cover is cut away.
   */
  as?: "div" | "a";
  /** What is under the cover. It shows a strip down one side or the other, so use both. */
  inside: React.ReactNode;
  /** How far the cover opens, in degrees. */
  angle?: number;
  /** Classes for the cover: background, border, padding. The background has to be solid. */
  coverClassName?: string;
  /** Classes for the inside: background and padding. */
  insideClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** From when it starts to open: 260ms of opening, and then time to see what is there. */
const PRESS_HOLD_MS = 900;
/** Once it has been shut this long it is really shut, and can open another way. */
const SHUT_MS = 420;

type Point = { x: number; y: number };

/**
 * Keeps `data-hui-on` on the effect while something has it open: a cursor, keyboard focus or
 * a finger. One attribute for all three, so none of them can leave it on behind another.
 *
 * `aim` runs just before it opens, with where the pointer is, or null for the keyboard. Not
 * while it is still closing: moving the hinge then would move the cover.
 *
 * The host is found through its child, so a ref passed to this component is left alone.
 */
function useOpen(
  inner: React.RefObject<HTMLElement | null>,
  aim: (host: HTMLElement, at: Point | null) => void,
  as?: string,
) {
  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
    let step: number | undefined;
    let hovering = false;
    let focused = false;
    let pressed = false;
    /** When this press began to play. 0 while it is still waiting, and once it is over. */
    let playedAt = 0;
    let on = false;
    let shutAt = -SHUT_MS;
    let at: Point | null = null;

    const sync = () => {
      const next = hovering || focused || playedAt > 0;
      if (next === on) return;
      on = next;
      if (!on) shutAt = performance.now();
      else if (performance.now() - shutAt >= SHUT_MS) aim(host, at);
      host.toggleAttribute("data-hui-on", on);
    };
    const play = () => {
      playedAt = performance.now();
      sync();
    };
    const rest = () => {
      playedAt = 0;
      sync();
    };
    const enter = (event: PointerEvent) => {
      // G7: this path is for a cursor. A finger has its own below, on any device.
      if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
      hovering = true;
      at = { x: event.clientX, y: event.clientY };
      sync();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = false;
      sync();
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, and must not hold it open.
      focused = event.target instanceof Element && event.target.matches(":focus-visible");
      at = null;
      sync();
    };
    const blur = () => {
      focused = false;
      sync();
    };
    const down = (event: PointerEvent) => {
      // Pressing takes over from the keyboard. The browser sends no focus event for it.
      focused = false;
      sync();
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      window.clearTimeout(step);
      pressed = true;
      // A second tap while it is still open from the first keeps it open.
      if (!playedAt) at = { x: event.clientX, y: event.clientY };
      playedAt = 0;
      step = window.setTimeout(play, PRESS_WAIT_MS);
    };
    const up = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      // A tap can be over before the wait is. It was still a press, so it still plays.
      if (!playedAt) play();
      step = window.setTimeout(rest, Math.max(0, PRESS_HOLD_MS - (performance.now() - playedAt)));
    };
    const cancel = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      rest();
    };

    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", cancel);
    return () => {
      window.clearTimeout(step);
      host.removeAttribute("data-hui-on");
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", cancel);
    };
  }, [inner, aim, as]);
}

/** Puts the hinge on the far side, so the edge that lifts is the one the pointer came in by. */
const aim = (host: HTMLElement, at: Point | null) => {
  const box = host.getBoundingClientRect();
  const right = at === null || at.x >= box.left + box.width / 2;
  host.style.setProperty("--hui-side", right ? "-1" : "1");
};

/**
 * Technique (G4, G5, G12).
 *
 * `--hui-side` is 1 when the left edge lifts and -1 when the right one does. The hinge, the
 * direction of the turn and the shading on the inside are all worked out from it, and at rest
 * none of them shows, which is when it changes.
 *
 * The cover opens in G3's enter band on the spring, so it swings a little and hangs. It closes
 * in the release band on the out-curve: a spring would push it through the page behind.
 *
 * The cover comes towards the viewer, so its open edge stands above and below the card by about
 * a tenth of the card's width. Leave room for it, and do not clip it.
 *
 * G8: at rest it is a closed card, and the cover says what it is. On touch a press opens the
 * side nearer the finger, holds it long enough to look, and closes it. G10: under reduced
 * motion the same strip is uncovered at once, and the cover does not turn.
 */
export function HingeCard({
  as = "div",
  inside,
  angle = 50,
  coverClassName = "border border-black/10 bg-white p-5",
  insideClassName = "bg-neutral-900 p-4 text-white",
  className,
  children,
  ...props
}: HingeCardProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, aim, as);

  return (
    <Tag
      {...props}
      className={[
        "group/hinge relative isolate block [-webkit-tap-highlight-color:transparent]",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the card is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        className={[
          "relative block h-full overflow-hidden rounded-[inherit]",
          "[transform-origin:calc(50%+50%*var(--hui-side,-1))_50%]",
          "motion-safe:[transform:perspective(1600px)_rotateY(calc(var(--hui-go)*var(--hui-side,-1)*var(--hui-angle)))]",
          "motion-safe:[transition:transform_calc(420ms-160ms*var(--hui-go))_cubic-bezier(0.23,1,0.32,1)] motion-safe:group-data-[hui-on]/hinge:[transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)]",
          // The side that lifts is cut back by about what the turn would have uncovered.
          "motion-reduce:[clip-path:inset(0_calc(14%*var(--hui-go)*(1-var(--hui-side,-1)))_0_calc(14%*var(--hui-go)*(1+var(--hui-side,-1))))]",
          coverClassName,
        ].join(" ")}
        style={{ "--hui-angle": `${angle}deg` } as React.CSSProperties}
      >
        {children}
        {/* The cover turns away from the light. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black [opacity:calc(var(--hui-go)*0.07)] [transition:opacity_200ms_ease] motion-reduce:hidden"
        />
      </span>
      <span
        ref={inner}
        // After the cover, so it is read after it, and behind it. A pixel in from the edge, or it
        // would show round the cover's corners at rest.
        className={`absolute inset-px -z-10 block overflow-hidden rounded-[inherit] ${insideClassName}`}
      >
        {inside}
        {/* The shade the cover throws, deepest at the hinge. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_left,rgb(0_0_0/0.45),transparent_85%)] [transform:scaleX(var(--hui-side,-1))] motion-reduce:hidden"
        />
      </span>
    </Tag>
  );
}
