"use client";

import * as React from "react";

type PeelOwnProps = {
  /** How far along each edge the corner peels, in px. Less than the button's height. */
  size?: number;
  /** Classes for the sticker: its colours. The background has to be solid. */
  faceClassName?: string;
  /** Classes for the back of the sticker, seen on the folded corner. */
  backClassName?: string;
  /** Classes for what is underneath: its colour. */
  underClassName?: string;
};

type PeelButtonProps =
  | (PeelOwnProps & { as?: "button" } & React.ComponentPropsWithoutRef<"button">)
  | (PeelOwnProps & { as: "a" } & React.ComponentPropsWithoutRef<"a">);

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
 * while it is still closing: turning it round then would show.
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

/** Turns the drawing round so the corner that peels is the one nearest the pointer. */
const aim = (host: HTMLElement, at: Point | null) => {
  const box = host.getBoundingClientRect();
  const left = at !== null && at.x < box.left + box.width / 2;
  const top = at !== null && at.y < box.top + box.height / 2;
  host.style.setProperty("--hui-x", left ? "-1" : "1");
  host.style.setProperty("--hui-y", top ? "-1" : "1");
};

/**
 * Technique (G4, G5, G12).
 *
 * Folding paper is a reflection. The face is cut along a diagonal, and the folded corner is
 * the button's own shape mirrored in that diagonal, so its tip has the button's own radius,
 * from square to pill. Both work from `--hui-s`, how far the fold is along each edge, on the
 * same clock, and so the fold and the cut are always the one line.
 *
 * It is all drawn for the bottom right corner. The others are that drawing mirrored, with the
 * label mirrored back. The corner is chosen on the way in and kept until it is shut again.
 *
 * It peels in G3's enter band on the spring, so the corner lifts a little far and gives, and
 * goes down in the release band on the out-curve, which is how a sticker is pressed flat.
 *
 * G8: at rest it is an ordinary button. On touch a press peels the corner nearest the finger
 * and lets it back down. G10: under reduced motion the colour underneath shows faintly through.
 */
export function PeelButton({
  size = 30,
  faceClassName = "bg-neutral-900 text-white",
  backClassName = "bg-neutral-300",
  underClassName = "bg-amber-400",
  as = "button",
  className,
  children,
  ...props
}: PeelButtonProps) {
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, aim, as);
  // Both members of the union accept what is spread here; the caller's type is checked above.
  const Tag = as as "button";
  const timing =
    "[transition-duration:calc(420ms-160ms*var(--hui-go))] [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] motion-safe:group-data-[hui-on]/peel:[transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)]";

  return (
    <Tag
      {...(props as React.ComponentPropsWithoutRef<"button">)}
      className={[
        "group/peel relative isolate inline-grid place-items-center overflow-hidden whitespace-nowrap",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
        "[-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: on its own clock, so a press never waits for the corner.
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        ref={inner}
        className="absolute inset-0 rounded-[inherit] p-[inherit] [transform:scale(var(--hui-x,1),var(--hui-y,1))]"
        style={
          {
            // It starts 10px off the corner, so the shadow of the fold is not seen at rest.
            "--hui-s": `calc(var(--hui-go) * ${size + 10}px - 10px)`,
          } as React.CSSProperties
        }
      >
        {/* Only as much of it as the fold uncovers. Whole, it would show at rest as a thin line
            of colour round the edge of the button. */}
        <span
          aria-hidden="true"
          className={[
            "absolute inset-0",
            "motion-safe:[clip-path:polygon(calc(100%-var(--hui-s)-4px)_calc(100%+2px),calc(100%+2px)_calc(100%-var(--hui-s)-4px),calc(100%+2px)_calc(100%+2px))]",
            "motion-safe:[transition-property:clip-path]",
            "motion-reduce:[opacity:var(--hui-go)] motion-reduce:[transition:opacity_200ms_ease]",
            timing,
            underClassName,
          ].join(" ")}
        />
        <span
          className={[
            "absolute inset-0 rounded-[inherit] p-[inherit]",
            "motion-safe:[clip-path:polygon(-2px_-2px,calc(100%+2px)_-2px,calc(100%+2px)_calc(100%-var(--hui-s)-2px),calc(100%-var(--hui-s)-2px)_calc(100%+2px),-2px_calc(100%+2px))]",
            "motion-safe:[transition-property:clip-path]",
            "motion-reduce:[opacity:calc(1-0.14*var(--hui-go))] motion-reduce:[transition:opacity_200ms_ease]",
            timing,
            faceClassName,
          ].join(" ")}
        >
          <span className="absolute inset-0 flex items-center justify-center p-[inherit] [transform:scale(var(--hui-x,1),var(--hui-y,1))]">
            {/* One box, or a label of text and elements would lose the spaces between them. */}
            <span>{children}</span>
          </span>
          {/* As tall as the button, so a pill's radius comes out the same on both. */}
          <span
            aria-hidden="true"
            className={[
              "absolute left-full top-full aspect-square h-full rounded-[inherit] motion-reduce:hidden",
              "shadow-[-1px_-1px_5px_rgb(0_0_0/0.4)] [transform:translate(calc(-1*var(--hui-s)),calc(-1*var(--hui-s)))] [transition-property:transform]",
              timing,
              backClassName,
            ].join(" ")}
            style={{
              // Darker towards the fold, where the paper turns away.
              backgroundImage: `linear-gradient(135deg, rgb(255 255 255 / 0.35), rgb(0 0 0 / 0.22) ${Math.round(size * 0.72)}px)`,
            }}
          />
        </span>
      </span>
      {/* Holds the button open. The rest is out of the flow. */}
      <span aria-hidden="true" className="invisible">
        {children}
      </span>
    </Tag>
  );
}
