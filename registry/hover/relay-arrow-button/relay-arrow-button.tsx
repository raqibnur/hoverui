"use client";

import * as React from "react";

type RelayArrowOwnProps = {
  /** Which way the arrow leaves. Its twin always arrives from the opposite side. */
  direction?: "up-right" | "right";
  /** Replaces the drawn arrow. It should point in `direction`, and is rendered twice. */
  icon?: React.ReactNode;
  /** Classes for the window the arrow passes through: size, background, radius. */
  iconClassName?: string;
};

type RelayArrowButtonProps =
  | (RelayArrowOwnProps & { as?: "button" } & React.ComponentPropsWithoutRef<"button">)
  | (RelayArrowOwnProps & { as: "a" } & React.ComponentPropsWithoutRef<"a">);

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** The whole handoff: the twin sets off 70ms late and travels for 240ms. */
const PRESS_HOLD_MS = 320;

/** Travel, as a share of the window, so both arrows are fully outside it when away. */
const TRAVEL = {
  "up-right": { x: "100%", y: "-100%" },
  right: { x: "100%", y: "0%" },
} as const;

const PATH = {
  "up-right": "M7 17 17 7M8.5 7H17v8.5",
  right: "M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5",
} as const;

/**
 * Technique (G4, G5, G12).
 *
 * The root sets `--hui-go` to 1 while hovered or focused, and each arrow works out its own
 * transform from it. The movement is all CSS. The only JavaScript is for touch, where there
 * is no hover to set it.
 *
 * The beat is a delay that swaps arrows with the direction. Going, the resident leaves at
 * once and its twin waits 70ms. Coming back, the twin starts first, on the out-curve so it is
 * most of the way gone by the time the resident sets off, and the resident lands on the
 * spring. A transition takes the timing of the state it is heading for, so one calc per arrow
 * covers both. The cost is that a reversal mid-handoff holds the waiting arrow for that same
 * 70ms; without it the two would travel together, as one strip.
 *
 * G8: at rest there is one arrow, in place, which is a complete button on any device. On
 * touch a press runs the handoff.
 */
export function RelayArrowButton({
  direction = "up-right",
  icon,
  iconClassName = "size-[1.5em]",
  as = "button",
  className,
  children,
  style,
  ...props
}: RelayArrowButtonProps) {
  /**
   * G8: a finger has no hover, so on touch a press sets `data-hui-press` and the classes
   * below treat it as arrival. A quick tap still gets all of it, a scroll cancels it, and it
   * always clears itself. The host is found through its child, so a ref passed to this
   * component is left alone.
   */
  const inner = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
    const control: HTMLElement = host;
    let step: number | undefined;
    let pressed = false;
    /** When this press began to play. 0 while it is still waiting. */
    let playedAt = 0;

    const play = () => {
      playedAt = performance.now();
      host.dataset.huiPress = "";
    };
    const rest = () => {
      delete host.dataset.huiPress;
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      window.clearTimeout(step);
      pressed = true;
      playedAt = 0;
      step = window.setTimeout(play, PRESS_WAIT_MS);
    };
    const up = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      // A tap can be over before the wait is. It was still a press.
      if (!playedAt) play();
      step = window.setTimeout(rest, PRESS_HOLD_MS - (performance.now() - playedAt));
    };
    const cancel = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      // Even if this touch never played: a tap just before may have, and be waiting to clear.
      rest();
    };

    control.addEventListener("pointerdown", down);
    control.addEventListener("pointerup", up);
    control.addEventListener("pointercancel", cancel);
    return () => {
      window.clearTimeout(step);
      rest();
      control.removeEventListener("pointerdown", down);
      control.removeEventListener("pointerup", up);
      control.removeEventListener("pointercancel", cancel);
    };
  }, [as]);

  // Both members of the union accept what is spread here; the caller's type is checked above.
  const Tag = as as "button";
  const glyph = icon ?? (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATH[direction]} />
    </svg>
  );
  const runner = "absolute inset-0 flex items-center justify-center";

  return (
    <Tag
      {...(props as React.ComponentPropsWithoutRef<"button">)}
      style={
        {
          "--hui-dx": TRAVEL[direction].x,
          "--hui-dy": TRAVEL[direction].y,
          ...style,
        } as React.CSSProperties
      }
      className={[
        "group/relay inline-flex items-center gap-[0.6em]",
        // At rest, and so the timing a leave uses: G3's release band, on the spring.
        "[--hui-go:0] [--hui-duration:420ms] [--hui-ease:cubic-bezier(0.34,1.4,0.64,1)]",
        // G7: Tailwind's hover carries (hover: hover) and pointer-fine the rest, so a tap
        // cannot latch it where touch is the main pointer. A touchscreen laptop with a mouse
        // matches both, so there a tap holds it until the next tap or move elsewhere.
        "pointer-fine:hover:[--hui-go:1] pointer-fine:hover:[--hui-duration:240ms] pointer-fine:hover:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        // G8: a finger, for as long as the script above says.
        "data-[hui-press]:[--hui-go:1] data-[hui-press]:[--hui-duration:240ms] data-[hui-press]:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        // The handoff is the answer to a tap, so the browser's own flash is not needed.
        "[-webkit-tap-highlight-color:transparent]",
        // G9: focus runs the same handoff once. The end state looks like the start by
        // design, so the ring is what stays visible.
        "focus-visible:[--hui-go:1] focus-visible:[--hui-duration:240ms] focus-visible:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        // Tailwind's ring is currentColor unless told otherwise. Naming that here would tie
        // with a consumer's own ring colour and could beat it (G16).
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: on its own clock, so a press never inherits the spring.
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span>{children}</span>
      {/*
       * G10: with movement declined the handoff is gone, so the window answers the pointer
       * with a change of opacity instead.
       */}
      <span
        ref={inner}
        aria-hidden="true"
        className={[
          "relative inline-block shrink-0 overflow-hidden",
          "motion-reduce:[transition:opacity_200ms_ease] motion-reduce:pointer-fine:group-hover/relay:opacity-70 motion-reduce:group-data-[hui-press]/relay:opacity-70",
          iconClassName,
        ].join(" ")}
      >
        <span
          className={`${runner} motion-safe:[transform:translate(calc(var(--hui-dx)*var(--hui-go)),calc(var(--hui-dy)*var(--hui-go)))]`}
          style={{
            transition: "transform var(--hui-duration) var(--hui-ease)",
            transitionDelay: "calc(70ms * (1 - var(--hui-go)))",
          }}
        >
          {glyph}
        </span>
        <span
          className={`${runner} motion-safe:[transform:translate(calc(var(--hui-dx)*(var(--hui-go)-1)),calc(var(--hui-dy)*(var(--hui-go)-1)))] motion-reduce:hidden`}
          style={{
            transition: "transform var(--hui-duration) cubic-bezier(0.23, 1, 0.32, 1)",
            transitionDelay: "calc(70ms * var(--hui-go))",
          }}
        >
          {glyph}
        </span>
      </span>
    </Tag>
  );
}
