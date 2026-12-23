"use client";

import * as React from "react";

type DoorOwnProps = {
  /** The second label, standing behind the doors. Hidden from assistive technology. */
  behind: React.ReactNode;
  /** Classes for the doors: their colours. The background has to be solid. */
  doorClassName?: string;
  /** Classes for what is behind the doors: its colours. */
  behindClassName?: string;
};

type DoorButtonProps =
  | (DoorOwnProps & { as?: "button" } & React.ComponentPropsWithoutRef<"button">)
  | (DoorOwnProps & { as: "a" } & React.ComponentPropsWithoutRef<"a">);

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** From when they start to move: the doors open in 240ms, and what is behind them needs time to be read. */
const PRESS_HOLD_MS = 900;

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
 * Technique (G4, G5, G12).
 *
 * There are two doors, and each is the whole face of the button with half of it clipped away.
 * Together they read as one label, so the cut goes through whichever letter is in the middle,
 * and each door carries its half of the word off with it. The label behind never moves, which
 * is what puts it behind. Its background is clipped to the gap on the doors' own timing: left
 * whole, it would show at rest as a thin line of colour round the edge of the button.
 *
 * Both doors work out their transform from `--hui-go`, so it is all CSS once that is set, and
 * a door turned round halfway goes back from where it is.
 *
 * They open in G3's enter band and close in its release band, both on the out-curve. The
 * spring would drive each door past the middle and print half a letter twice.
 *
 * G8: at rest the doors are shut and it is an ordinary button. On touch a press opens them,
 * holds them long enough to read, and shuts them. G10: under reduced motion they fade.
 */
export function DoorButton({
  behind,
  doorClassName = "bg-neutral-900 text-white",
  behindClassName = "bg-neutral-200 text-neutral-900",
  as = "button",
  className,
  children,
  ...props
}: DoorButtonProps) {
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, PRESS_HOLD_MS, as);
  // Both members of the union accept what is spread here; the caller's type is checked above.
  const Tag = as as "button";

  const door = (side: "left" | "right") => (
    <span
      aria-hidden={side === "right" || undefined}
      className={[
        "absolute inset-0 flex items-center justify-center p-[inherit]",
        side === "left"
          ? // Half a pixel over the middle, or the join shows as a line on some widths. The outer
            // edges go past the button, whose own corners do the cutting there.
            "[clip-path:inset(-2px_calc(50%-0.5px)_-2px_-2px)] motion-safe:[transform:translateX(calc(var(--hui-go)*-51%))]"
          : "[clip-path:inset(-2px_-2px_-2px_50%)] motion-safe:[transform:translateX(calc(var(--hui-go)*51%))]",
        "motion-safe:[transition:transform_calc(420ms-180ms*var(--hui-go))_cubic-bezier(0.23,1,0.32,1)]",
        "motion-reduce:[opacity:calc(1-var(--hui-go))] motion-reduce:[transition:opacity_200ms_ease]",
        doorClassName,
      ].join(" ")}
    >
      {/* One box, or a label of text and elements would lose the spaces between them. */}
      <span>{children}</span>
      {/* The door's edge. It is only there to be seen once the doors have parted. */}
      <span
        className={`absolute inset-y-0 w-px bg-current ${side === "left" ? "right-1/2" : "left-1/2"}`}
        style={{ opacity: "calc(var(--hui-go) * 0.35)", transition: "opacity 200ms ease" }}
      />
    </span>
  );

  return (
    <Tag
      {...(props as React.ComponentPropsWithoutRef<"button">)}
      className={[
        "relative isolate inline-grid place-items-center overflow-hidden whitespace-nowrap",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
        "[-webkit-tap-highlight-color:transparent]",
        // Tailwind's ring is currentColor unless told otherwise. Naming that here would tie
        // with a consumer's own ring colour and could beat it (G16).
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: on its own clock, so a press never waits for the doors.
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        ref={inner}
        aria-hidden="true"
        className={[
          "absolute inset-0 flex items-center justify-center p-[inherit]",
          // A little further than the doors go, so there is never a gap between them and this.
          "motion-safe:[clip-path:inset(0_calc(50%-53%*var(--hui-go)))]",
          "motion-safe:[transition:clip-path_calc(420ms-180ms*var(--hui-go))_cubic-bezier(0.23,1,0.32,1)]",
          // There at once and gone last, so the page never shows through the doors as they fade.
          "motion-reduce:[opacity:var(--hui-go)] motion-reduce:[transition:opacity_0s_calc(200ms*(1-var(--hui-go)))]",
          behindClassName,
        ].join(" ")}
      >
        <span>{behind}</span>
      </span>
      {/* These hold the button open to the wider of the two labels. The rest is out of the flow. */}
      <span aria-hidden="true" className="invisible [grid-area:1/1]">
        {behind}
      </span>
      <span aria-hidden="true" className="invisible [grid-area:1/1]">
        {children}
      </span>
      {door("left")}
      {door("right")}
    </Tag>
  );
}
