"use client";

import * as React from "react";

type HalftoneOwnProps = {
  /** Colour of the dots, and so of the button once they have merged. Any CSS colour. */
  fillColor?: string;
  /** Colour of the label once the dots have merged. It has to be readable on `fillColor`. */
  fillTextColor?: string;
  /**
   * How many dots fit across the button. Fewer makes a coarser screen. It holds for a button
   * twice as wide as it is tall, or wider; a squarer one shows fewer, larger dots.
   */
  columns?: number;
};
type HalftoneButtonProps =
  | (HalftoneOwnProps & { as?: "button" } & React.ComponentPropsWithoutRef<"button">)
  | (HalftoneOwnProps & { as: "a" } & React.ComponentPropsWithoutRef<"a">);

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * How long a finger has to stay before the button answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** One dot swelling: G3's enter band. The class below repeats it. */
const SWELL_MS = 200;
/** How much later the last dot starts than the first. */
const SWEEP_MS = 140;

/** The screen, in its own units: dots 10 apart, in rows set like bricks. */
const PITCH = 10;
const ROW = PITCH * 0.866;
/** Enough that three neighbours meet in the middle, with a little over for the edges. */
const RADIUS = 6.3;
/** At rest a dot is a speck, never nothing (G6). */
const SPECK = 0.13;
const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Technique (G4, G5, G12).
 *
 * This is how print makes a grey: the dots never move, they only change size. Each one is a
 * circle with a scale transition, and the delay is what makes a front of it. The host holds a
 * direction, each dot knows its own place, and one `calc` turns the two into how long that dot
 * waits. So a change of direction is two custom properties, not one per dot.
 *
 * Going in, the front starts at the side the cursor crossed. Coming out, the dots furthest from
 * where it left shrink first, so the colour drains after it. A dot that has not swelled yet
 * when the cursor leaves never does.
 *
 * The screen is one SVG that covers the button the way `object-fit: cover` would, so nothing
 * is measured. The label changes colour as the front passes the middle.
 *
 * G8: at rest the button is a finished one, with a fine grain. On touch a press floods it from
 * the finger. G10: under reduced motion no dot changes size, and the colour fades in whole.
 */
export function HalftoneButton({
  fillColor = "var(--foreground)",
  fillTextColor = "var(--background)",
  columns = 16,
  as = "button",
  className,
  children,
  ...rest
}: HalftoneButtonProps) {
  // Both members of the union accept what is spread here; the caller's type is checked above.
  const Tag = as as "button";
  const props = rest as React.ComponentPropsWithoutRef<"button">;
  const root = React.useRef<HTMLButtonElement>(null);
  /** Hover, focus and a finger are held apart, so one ending never drains another. */
  const held = React.useRef({ hover: false, focus: false, finger: false });
  /** The next step of a touch: the wait before the dots swell, or the hold before they shrink. */
  const step = React.useRef<number | undefined>(undefined);
  const press = React.useRef<{ x: number; y: number; since: number } | null>(null);

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  const rows = Math.ceil((columns * PITCH) / 2 / ROW);
  const width = columns * PITCH;
  const height = round(rows * ROW);

  /** Points the front away from a place on the button, or on the way out, toward it. */
  const sync = (at?: { x: number; y: number }) => {
    const el = root.current;
    if (!el) return;
    const on = held.current.hover || held.current.focus || held.current.finger;
    if (on === el.hasAttribute("data-hui-on")) return;
    const box = el.getBoundingClientRect();
    let x = -0.5;
    let y = 0;
    if (at) {
      const share = (v: number) => Math.min(1, Math.max(0, v)) - 0.5;
      x = share((at.x - box.left) / box.width);
      y = share((at.y - box.top) / box.height);
    }
    // Shares that add up to 1 keep every dot's delay between nothing and the whole sweep.
    const sum = Math.abs(x) + Math.abs(y);
    if (sum < 0.05) [x, y] = [-1, 0];
    else [x, y] = [x / sum, y / sum];
    // A wide button shows only a strip of the screen. The front has to cross what shows, not
    // the whole of it, or coming in from above would start late and then go all at once.
    const zoom = Math.max(box.width / width, box.height / height);
    x *= (zoom * width) / box.width;
    y *= (zoom * height) / box.height;
    el.style.setProperty("--hui-vx", String(round(on ? -x : x)));
    el.style.setProperty("--hui-vy", String(round(on ? -y : y)));
    el.toggleAttribute("data-hui-on", on);
  };

  const startPress = () => {
    if (!press.current) return;
    press.current.since = performance.now();
    held.current.finger = true;
    sync(press.current);
  };

  const endPress = (event: React.PointerEvent, cancelled: boolean) => {
    if (event.pointerType !== "touch" || !event.isPrimary || !press.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!press.current.since && !cancelled) startPress();
    const { x, y, since } = press.current;
    press.current = null;
    const at = cancelled ? { x, y } : { x: event.clientX, y: event.clientY };
    const left = cancelled ? 0 : Math.max(0, SWELL_MS + SWEEP_MS - (performance.now() - since));
    step.current = window.setTimeout(() => {
      held.current.finger = false;
      sync(at);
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
        held.current.hover = true;
        sync({ x: event.clientX, y: event.clientY });
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        if (event.pointerType === "touch" || !held.current.hover) return;
        held.current.hover = false;
        sync({ x: event.clientX, y: event.clientY });
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // Pressing takes over from the keyboard: no focus event follows to say so.
        held.current.focus = false;
        if (event.pointerType !== "touch" || !event.isPrimary) return sync({ x: event.clientX, y: event.clientY });
        window.clearTimeout(step.current);
        press.current = { x: event.clientX, y: event.clientY, since: 0 };
        step.current = window.setTimeout(startPress, PRESS_WAIT_MS);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        endPress(event, false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        endPress(event, true);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: a mouse click focuses too, and must not hold the colour.
        if (!event.currentTarget.matches(":focus-visible")) return;
        held.current.focus = true;
        sync();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!held.current.focus) return;
        held.current.focus = false;
        sync();
      }}
      className={[
        "group/halftone relative isolate inline-flex items-center justify-center overflow-hidden",
        "[-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: on its own clock.
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--hui-vx": 1,
          "--hui-vy": 0,
          ...props.style,
        } as React.CSSProperties
      }
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
        style={{ fill: fillColor }}
      >
        {Array.from({ length: rows + 1 }, (_, r) =>
          // One more in the rows that start on the edge, so that they end on the other one.
          Array.from({ length: columns + (r % 2) }, (_, c) => {
            const x = c * PITCH + (r % 2 ? 0 : PITCH / 2);
            const y = r * ROW;
            const place = `0.5 + ${round(x / width - 0.5)} * var(--hui-vx) + ${round(y / height - 0.5)} * var(--hui-vy)`;
            return (
              <circle
                key={`${r}-${c}`}
                cx={round(x)}
                cy={round(y)}
                r={RADIUS}
                className={[
                  "opacity-30 [transform-box:fill-box] [transform-origin:center] [transform:scale(var(--hui-speck))]",
                  "motion-safe:transition-[transform,opacity] motion-safe:[transition-duration:400ms] motion-safe:[transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)]",
                  "motion-safe:group-data-[hui-on]/halftone:[transform:scale(1)] motion-safe:group-data-[hui-on]/halftone:opacity-100",
                  "motion-safe:group-data-[hui-on]/halftone:[transition-duration:200ms] motion-safe:group-data-[hui-on]/halftone:[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]",
                ].join(" ")}
                style={
                  {
                    "--hui-speck": SPECK,
                    transitionDelay: `calc(${SWEEP_MS}ms * (${place}))`,
                  } as React.CSSProperties
                }
              />
            );
          }),
        )}
        {/* Only for reduced motion: the merged dots, as one sheet. */}
        <rect
          width={width}
          height={height}
          className="opacity-0 [transition:opacity_200ms_ease] group-data-[hui-on]/halftone:opacity-100 motion-safe:hidden"
        />
      </svg>
      <span
        className="[transition:color_160ms_ease_90ms] group-data-[hui-on]/halftone:text-[var(--hui-label)]"
        style={{ "--hui-label": fillTextColor } as React.CSSProperties}
      >
        {children}
      </span>
    </Tag>
  );
}
