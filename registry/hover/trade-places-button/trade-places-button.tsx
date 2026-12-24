"use client";

import * as React from "react";

type TradePlacesOwnProps = {
  /** The icon. It starts before the label, and is decoration: the label says what this does. */
  icon: React.ReactNode;
  /**
   * Classes for the disc the icon sits on: size, colours, radius. The background has to be
   * solid, because it covers the label on its way past.
   */
  iconClassName?: string;
};

type TradePlacesButtonProps =
  | (TradePlacesOwnProps & { as?: "button" } & React.ComponentPropsWithoutRef<"button">)
  | (TradePlacesOwnProps & { as: "a" } & React.ComponentPropsWithoutRef<"a">);

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** From when it starts to play: 260ms to change places, and a moment to see that they have. */
const PRESS_HOLD_MS = 620;

/**
 * Keeps `data-hui-on` on the effect while something has it open: a cursor, keyboard focus or
 * a finger. One attribute for all three, so none of them can leave it on behind another.
 *
 * The host is found through its child, so a ref passed to this component is left alone.
 */
function useOpen(inner: React.RefObject<HTMLElement | null>, as?: string) {
  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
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
  }, [inner, as]);
}

/**
 * Technique (G4, G5, G12).
 *
 * A turntable. The icon and the label each sit in a box as wide as both of them together, and
 * the box makes half a turn about its middle while what is in it turns back by as much, so it
 * always faces out. Half a turn about the shared middle is exactly a swap, whatever the two
 * widths are, so nothing is measured. The icon is further from the middle, so it comes round
 * the front and grows a little on the way, and the label goes behind it.
 *
 * It goes in G3's enter band on the in-out curve: on the out-curve the icon would be past the
 * label within three frames. It comes back in the release band on the spring, which turns it
 * about ten degrees past home and moves the ends by a pixel or two.
 *
 * The button is the same width both ways, so nothing around it shifts. At the front the icon
 * is about an eighth larger with a label of two short words, and more with a longer one, so
 * keep the label short and do not clip the button.
 *
 * G8: at rest it is a button with an icon. On touch a press swaps the two and lets them back.
 * G10: under reduced motion they stay where they are and the icon dims instead.
 */
export function TradePlacesButton({
  icon,
  iconClassName = "size-[1.75em] rounded-full bg-white text-neutral-900",
  as = "button",
  className,
  children,
  ...props
}: TradePlacesButtonProps) {
  // Both members of the union accept what is spread here; the caller's type is checked above.
  const Tag = as as "button";
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, as);

  const timing =
    "motion-safe:[transition:transform_calc(420ms-160ms*var(--hui-go))_cubic-bezier(0.34,1.4,0.64,1)] motion-safe:group-data-[hui-on]/trade:[transition-timing-function:cubic-bezier(0.77,0,0.175,1)]";
  const table = `motion-safe:[transform-style:preserve-3d] motion-safe:[transform:rotateY(calc(var(--hui-go)*180deg))] ${timing}`;
  const rider = `motion-safe:[transform:rotateY(calc(var(--hui-go)*-180deg))] ${timing}`;
  const disc = `flex shrink-0 items-center justify-center ${iconClassName}`;

  return (
    <Tag
      {...(props as React.ComponentPropsWithoutRef<"button">)}
      className={[
        "group/trade inline-flex items-center justify-center",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
        "[-webkit-tap-highlight-color:transparent]",
        // G9: focus makes the swap as well. The ring is what says it is focus.
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: on its own clock, so a press never inherits the spring.
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span ref={inner} className="relative block motion-safe:[perspective:420px] motion-safe:[transform-style:preserve-3d]">
        <span className={`flex items-center gap-[0.6em] ${table}`}>
          {/* Keeps the icon's place, at whatever size its classes give it. */}
          <span aria-hidden="true" className={`invisible ${disc}`} />
          <span className={`block whitespace-nowrap ${rider}`}>{children}</span>
        </span>
        <span aria-hidden="true" className={`absolute inset-0 flex items-center ${table}`}>
          <span
            className={`${disc} ${rider} motion-reduce:[opacity:calc(1-0.35*var(--hui-go))] motion-reduce:[transition:opacity_200ms_ease]`}
          >
            {icon}
          </span>
        </span>
      </span>
    </Tag>
  );
}
