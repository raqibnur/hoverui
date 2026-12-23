"use client";

import * as React from "react";

type TumblerPriceProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** The price at rest, with its currency sign and separators: "$1,290". */
  value: string;
  /**
   * The price it rolls to. Hidden from assistive technology, and a phone only shows it under
   * a press, so say it in words nearby as well.
   */
  to: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** From when it starts to play: the last wheel stops at about 400ms, and then the price has to be read. */
const PRESS_HOLD_MS = 1200;
/** Between one wheel and the next. The units go first, as they do on a real counter. */
const STAGGER_MS = 30;

/**
 * Keeps `data-hui-on` on the effect while something has it open: a cursor, keyboard focus or
 * a finger. One attribute for all three, so none of them can leave it on behind another.
 *
 * The listening is done by the link or button around the effect, if there is one, and the
 * host is found through its child, so a ref passed to this component is left alone.
 */
function useOpen(inner: React.RefObject<HTMLElement | null>, holdMs: number, as?: string) {
  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
    const control = host.closest<HTMLElement>("a,button,[role=button],summary") ?? host;
    let step: number | undefined;
    let hovering = false;
    let focused = false;
    let pressed = false;
    /** When this press began to play. 0 while it is still waiting, and once it is over. */
    let playedAt = 0;

    const sync = () => host.toggleAttribute("data-hui-on", hovering || focused || playedAt > 0);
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
      playedAt = 0;
      step = window.setTimeout(play, PRESS_WAIT_MS);
    };
    const up = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      // A tap can be over before the wait is. It was still a press, so it still plays.
      if (!playedAt) play();
      step = window.setTimeout(rest, Math.max(0, holdMs - (performance.now() - playedAt)));
    };
    const cancel = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      rest();
    };

    control.addEventListener("pointerenter", enter);
    control.addEventListener("pointerleave", leave);
    control.addEventListener("focusin", focus);
    control.addEventListener("focusout", blur);
    control.addEventListener("pointerdown", down);
    control.addEventListener("pointerup", up);
    control.addEventListener("pointercancel", cancel);
    return () => {
      window.clearTimeout(step);
      host.removeAttribute("data-hui-on");
      control.removeEventListener("pointerenter", enter);
      control.removeEventListener("pointerleave", leave);
      control.removeEventListener("focusin", focus);
      control.removeEventListener("focusout", blur);
      control.removeEventListener("pointerdown", down);
      control.removeEventListener("pointerup", up);
      control.removeEventListener("pointercancel", cancel);
    };
  }, [inner, holdMs, as]);
}

/**
 * What is printed on one wheel, and how far it turns. Digits run round in a ring, so from 9
 * to 0 is one step on and never nine back. Five is the same either way, and goes on. Anything else changes in a single step.
 */
function wheel(from: string, to: string) {
  if (from === to) return { turn: 0, cells: [{ at: 0, char: from }] };
  if (!/^\d$/.test(from) || !/^\d$/.test(to)) {
    return { turn: 1, cells: [{ at: 0, char: from }, { at: 1, char: to }] };
  }
  const turn = ((Number(to) - Number(from) + 14) % 10) - 4;
  const way = Math.sign(turn);
  const cells = [];
  // One more than it needs, behind the first: rolling home overshoots, and shows a sliver.
  for (let at = -way; at !== turn + way; at += way) {
    cells.push({ at, char: String((Number(from) + at + 20) % 10) });
  }
  return { turn, cells };
}

/**
 * Technique (G4, G5, G12).
 *
 * Every character is a window with a strip behind it, and the strip holds only the digits
 * between the two prices, whichever way round is shorter. Turning it is one transform worked
 * out from `--hui-go`, so all the wheels are CSS, and one turned back halfway carries on from
 * where it is.
 *
 * Prices of different lengths line up on the right, as in a column of figures. Each window is
 * as wide as the wider of its two characters, so nothing around the price moves.
 *
 * It arrives in G3's enter band on the out-curve, and rolls home in the release band on the
 * spring, which is a wheel dropping into its notch.
 *
 * G8: at rest it is the price. On touch a press rolls it over, holds it long enough to read,
 * and rolls it back. G10: under reduced motion the price changes at once.
 */
export function TumblerPrice({ value, to, className, ...props }: TumblerPriceProps) {
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, PRESS_HOLD_MS);

  const from = Array.from(value);
  const next = Array.from(to);
  const length = Math.max(from.length, next.length);
  const pad = (chars: string[]) => [...Array<string>(length - chars.length).fill(""), ...chars];
  const before = pad(from);
  const after = pad(next);

  return (
    <span
      {...props}
      className={[
        "relative inline-flex whitespace-nowrap leading-none tabular-nums",
        "[--hui-go:0] [--hui-ease:cubic-bezier(0.34,1.4,0.64,1)]",
        "data-[hui-on]:[--hui-go:1] data-[hui-on]:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        "[-webkit-tap-highlight-color:transparent]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span ref={inner} className="sr-only">
        {value}
      </span>
      {before.map((char, i) => {
        const { turn, cells } = wheel(char, after[i]);
        return (
          <span
            // Counted from the right, so the units stay the units when the length changes.
            key={length - i}
            aria-hidden="true"
            className="relative inline-grid h-[1.3em] select-none items-center justify-items-center overflow-clip [mask-image:linear-gradient(transparent,black_16%,black_84%,transparent)]"
          >
            <span className="invisible [grid-area:1/1]">{char}</span>
            <span className="invisible [grid-area:1/1]">{after[i]}</span>
            <span
              className="absolute inset-0 transition-transform [transition-duration:calc(420ms-160ms*var(--hui-go))] [transition-timing-function:var(--hui-ease)] motion-reduce:[transition:none]"
              style={{
                transform: `translateY(calc(var(--hui-go) * ${-turn * 100}%))`,
                transitionDelay: `${(length - 1 - i) * STAGGER_MS}ms`,
              }}
            >
              {cells.map((cell) => (
                <span
                  key={cell.at}
                  className="absolute inset-x-0 flex h-full items-center justify-center"
                  style={{ top: `${cell.at * 100}%` }}
                >
                  {cell.char}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
