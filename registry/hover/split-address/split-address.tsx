"use client";

import * as React from "react";

type SplitAddressProps = Omit<React.ComponentPropsWithoutRef<"a">, "children"> & {
  /**
   * The address in pieces, in order. One with a `label` can be pointed at. One without, such as
   * the "@", belongs to whichever of those is nearest.
   */
  parts: { text: string; label?: string }[];
  /** How far the pieces step away from the chosen one, in px. */
  gap?: number;
  /** Classes for the chosen piece: its colour. */
  chosenClassName?: string;
  /** Classes for the label under it. */
  labelClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/**
 * How long a finger has to stay before anything answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** A quick tap holds it this long, to read one label. */
const PRESS_HOLD_MS = 900;

/**
 * Where the effect is being pointed at: a place on the screen, "keys" for keyboard focus, or
 * null for nowhere. A finger comes before the cursor, and the cursor before focus.
 */
type At = { x: number; y: number } | "keys" | null;

function useSlide(root: React.RefObject<HTMLElement | null>, answer: (at: At) => void) {
  const latest = React.useRef(answer);
  React.useEffect(() => {
    latest.current = answer;
  });

  React.useEffect(() => {
    const host = root.current;
    if (!host) return;
    const fine = window.matchMedia(FINE_POINTER);
    let cursor: At = null;
    let finger: At = null;
    /** When this touch began to play. 0 while it is still waiting. */
    let since = 0;
    let keys = false;
    let step: number | undefined;

    const settle = () => latest.current((since ? finger : null) ?? cursor ?? (keys ? "keys" : null));
    const play = () => {
      since = performance.now();
      settle();
    };
    const move = (event: PointerEvent) => {
      const at = { x: event.clientX, y: event.clientY };
      if (event.pointerType === "touch") {
        if (!finger || !event.isPrimary) return;
        finger = at;
        if (since) settle();
      } else if (fine.matches) {
        cursor = at;
        settle();
      }
    };
    const leave = (event: PointerEvent) => {
      // A finger leaves the moment it lifts, and has its own ending.
      if (event.pointerType === "touch" || !cursor) return;
      cursor = null;
      settle();
    };
    const down = (event: PointerEvent) => {
      // A press takes over from the keyboard, and the browser may send no focus event for it.
      if (keys) {
        keys = false;
        settle();
      }
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      window.clearTimeout(step);
      finger = { x: event.clientX, y: event.clientY };
      since = 0;
      step = window.setTimeout(play, PRESS_WAIT_MS);
    };
    const end = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary || !finger) return;
      window.clearTimeout(step);
      const cancelled = event.type === "pointercancel";
      // A tap can be over before the wait is. It still plays. A scroll was never a tap.
      if (!since && !cancelled) play();
      const left = cancelled ? 0 : PRESS_HOLD_MS - (performance.now() - since);
      step = window.setTimeout(() => {
        finger = null;
        since = 0;
        settle();
      }, Math.max(0, left));
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, which is not this.
      keys = event.target instanceof Element && event.target.matches(":focus-visible");
      settle();
    };
    const blur = () => {
      keys = false;
      settle();
    };

    host.addEventListener("pointerenter", move);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerup", end);
    host.addEventListener("pointercancel", end);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    return () => {
      window.clearTimeout(step);
      latest.current(null);
      host.removeEventListener("pointerenter", move);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerup", end);
      host.removeEventListener("pointercancel", end);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
    };
  }, [root]);
}

/**
 * Technique (G5, G12).
 *
 * The address comes apart at its joints. The chosen piece does not move, so the cursor never
 * loses it. Everything before it steps left and everything after it steps right, by the same
 * amount, and what the piece stands for comes up underneath.
 *
 * Which piece is chosen goes by where the pieces are at rest, because they move.
 *
 * The labels hang below the line, inside the padding. Leave them the room.
 *
 * G8: at rest it is an address, and all of it is a link. On touch it follows a finger along the
 * line, and a tap still opens the mail. Inside something that scrolls sideways, pass
 * `touchAction: "auto"` in `style`. G9: focus picks the first piece with a label. Screen readers
 * get the address in one piece, without the labels, so put nothing in them that matters.
 * G10: under reduced motion nothing steps aside, and the label fades in where it stands.
 */
export function SplitAddress({
  parts,
  gap = 9,
  chosenClassName = "text-red-600",
  labelClassName = "text-sm",
  className,
  ...props
}: SplitAddressProps) {
  const root = React.useRef<HTMLAnchorElement>(null);
  const [chosen, setChosen] = React.useState(-1);
  const labelled = parts.flatMap((part, index) => (part.label ? [index] : []));

  useSlide(root, (at) => {
    const host = root.current;
    if (!host || at === null || !labelled.length) return setChosen(-1);
    if (at === "keys") return setChosen(labelled[0]);
    const x = at.x - host.getBoundingClientRect().left - host.clientLeft;
    const away = (index: number) => {
      const el = host.querySelector<HTMLElement>(`[data-hui-part="${index}"]`);
      if (!el) return Infinity;
      return Math.max(el.offsetLeft - x, x - el.offsetLeft - el.offsetWidth, 0);
    };
    setChosen(labelled.reduce((best, index) => (away(index) < away(best) ? index : best)));
  });

  return (
    <a
      {...props}
      ref={root}
      className={["inline-block whitespace-nowrap py-9", className].filter(Boolean).join(" ")}
      style={{ touchAction: "pan-y pinch-zoom", ...props.style, position: "relative" }}
    >
      <span className="sr-only">{parts.map((part) => part.text).join("")}</span>
      <span aria-hidden="true">
        {parts.map((part, index) => {
          const on = index === chosen;
          const side = chosen < 0 || on ? 0 : index < chosen ? -1 : 1;
          return (
            <span
              key={index}
              data-hui-part={index}
              className={[
                "relative inline-block motion-reduce:![transform:none]",
                chosen < 0
                  ? "[transition:transform_420ms_cubic-bezier(0.34,1.4,0.64,1),opacity_200ms_ease]"
                  : "[transition:transform_240ms_cubic-bezier(0.23,1,0.32,1),opacity_140ms_ease]",
                on || chosen < 0 ? "" : "opacity-50",
              ].join(" ")}
              style={{ transform: `translate3d(${side * gap}px, 0, 0)` }}
            >
              <span className={`[transition:color_140ms_ease] ${on ? chosenClassName : ""}`}>
                {part.text}
              </span>
              {part.label ? (
                <span
                  className={[
                    "pointer-events-none absolute inset-x-0 top-full",
                    "[transition:opacity_160ms_ease,transform_240ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:![transform:none]",
                    on ? "" : "opacity-0 [transform:translateY(-6px)]",
                  ].join(" ")}
                >
                  <span
                    className={`block h-1.5 rounded-b-[3px] border-2 border-t-0 border-current ${chosenClassName}`}
                  />
                  <span
                    className={[
                      "absolute top-full mt-1.5 whitespace-nowrap",
                      // Kept inside the line at either end of it.
                      index === labelled[0]
                        ? "left-0"
                        : index === labelled[labelled.length - 1]
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2",
                      labelClassName,
                    ].join(" ")}
                  >
                    {part.label}
                  </span>
                </span>
              ) : null}
            </span>
          );
        })}
      </span>
    </a>
  );
}
