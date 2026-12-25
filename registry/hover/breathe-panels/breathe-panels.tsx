"use client";

import * as React from "react";

type BreathePanel = {
  href: string;
  /**
   * One `img` or `svg`. It is laid out once, at the width of an open panel, so put what matters
   * in the middle: a narrow panel shows its middle strip.
   */
  picture: React.ReactNode;
  /** The name. Short enough for a panel at rest; it fades out in the narrow ones. */
  label: React.ReactNode;
  /**
   * A line under the name that only an open panel has room for. Under reduced motion none opens,
   * so it never shows there: do not make it the only copy.
   */
  detail?: React.ReactNode;
};

type BreathePanelsProps = Omit<React.ComponentPropsWithoutRef<"ul">, "children"> & {
  /** Three to five. */
  panels: BreathePanel[];
  /** The share of the row an open panel takes, from 0 to 1. */
  open?: number;
  /** The space between two panels, in px. */
  gap?: number;
  /** The corners of a panel, in px. */
  radius?: number;
  /** Classes for the text on a panel: its colour, size and padding. */
  labelClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/**
 * How long a finger has to stay before a panel answers. Every scroll that starts here begins
 * as a press, and without this each one would open one.
 */
const PRESS_WAIT_MS = 70;
/** On touch, how long a panel stays open after the finger lifts, so the line in it can be read. */
const PRESS_HOLD_MS = 1300;
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Technique (G5, G12).
 *
 * No width changes. Every panel is two boxes, one inside the other, both as wide as an open one
 * and both cutting off what leaves them. The outer one slides to put the left edge where it
 * belongs, the inner one to put the right edge, and the picture slides back by half, so its
 * middle stays in the middle. It is never squashed or scaled, only seen through a wider or a
 * narrower window. `--hui-way` is -1 in a right-to-left page and mirrors the lot.
 *
 * A clip-path would need one box, but Safari runs that and a transform on different clocks, and
 * the gaps between the panels closed and opened as it went. With transforms alone, on one
 * timing, every edge is a straight mix of where it was and where it is going, so the gaps stay
 * the same. The cursor can change its mind half way, and CSS would then restart only the panels
 * with somewhere new to go, so `nudge` moves every target by a hair and they all restart
 * together. Every length is a share of an open panel, so nothing is measured, and a resize moves
 * the row without setting anything off.
 *
 * A panel only ever grows over the cursor that opened it, so an edge can never slide out from
 * under it and make it flicker.
 *
 * G8: at rest it is a row of equal panels. On touch a press opens one for a moment. G10: under
 * reduced motion they keep their places, and the others dim.
 */
export function BreathePanels({
  panels,
  open = 0.46,
  gap = 8,
  radius = 12,
  labelClassName = "p-4 text-white",
  className,
  ...props
}: BreathePanelsProps) {
  /** Which one is open, for each thing that can hold it. These change at human speed (G14). */
  const [hovered, setHovered] = React.useState<number | null>(null);
  const [focused, setFocused] = React.useState<number | null>(null);
  const [pressed, setPressed] = React.useState<number | null>(null);
  const count = panels.length;
  // A panel can be taken away while it is held, and then nothing says that it has let go.
  const active = [pressed, hovered, focused].find((i) => i !== null && i < count) ?? null;
  /** How many times that has changed. */
  const [turn, setTurn] = React.useState({ active, times: 0 });
  if (turn.active !== active) setTurn({ active, times: turn.times + 1 });
  /** Never the same twice running, and too small to see: a fiftieth of a pixel at most. */
  const nudge = (turn.times % 10) * 0.002;

  /** The next step of a touch: the wait before one opens, or the hold before it shuts. */
  const step = React.useRef<number | undefined>(undefined);
  const press = React.useRef<{ index: number; open: boolean } | null>(null);
  React.useEffect(() => () => window.clearTimeout(step.current), []);

  const startPress = () => {
    if (!press.current) return;
    press.current.open = true;
    setPressed(press.current.index);
  };
  const endPress = (event: React.PointerEvent, cancelled: boolean) => {
    if (event.pointerType !== "touch" || !event.isPrimary || !press.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!press.current.open && !cancelled) startPress();
    press.current = null;
    step.current = window.setTimeout(() => setPressed(null), cancelled ? 0 : PRESS_HOLD_MS);
  };

  const wide = open * 100;
  /** A panel's left edge and width, each as a share of the row and a number of px. */
  const place = (i: number, which: number | null) => {
    if (which === null) {
      const share = 100 / count;
      const px = -(gap * (count - 1)) / count;
      return { left: [i * share, i * (px + gap)], width: [share, px] };
    }
    const share = (100 - wide) / (count - 1);
    const px = -gap;
    const after = i > which;
    return {
      left: [i * share + (after ? wide - share : 0), i * (px + gap) + (after ? gap : 0)],
      width: i === which ? [wide, 0] : [share, px],
    };
  };
  /** The boxes that move are all as wide as an open panel, so that is what 100% is to them. */
  const length = ([share, px]: number[]) =>
    `calc(${round(share / open)}% + ${round(px)}px + ${nudge.toFixed(3)}px)`;
  const vars = (i: number, which: number | null, name: string) => {
    const { left, width } = place(i, which);
    return {
      [`--hui-${name}-left`]: length(left),
      // The panel's box is always `wide`. This is how much of it a narrow one hides.
      [`--hui-${name}-spare`]: length([wide - width[0], -width[1]]),
    };
  };

  const timing =
    active === null
      ? "motion-safe:duration-[420ms] motion-safe:ease-[cubic-bezier(0.34,1.4,0.64,1)]"
      : "motion-safe:duration-[260ms] motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)]";

  return (
    <ul
      {...props}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        if (event.pointerType !== "touch") setHovered(null);
      }}
      className={["relative block w-full overflow-clip [--hui-way:1] rtl:[--hui-way:-1]", className].filter(Boolean).join(" ")}
    >
      {panels.map(({ href, picture, label, detail }, i) => (
        <li
          key={i}
          // Clear of the pointer, because the box is wider than what shows of it.
          className={[
            // `clip`, not `hidden`: focus would scroll a hidden one to show the rest of its link.
            "pointer-events-none absolute inset-y-0 start-0 block overflow-clip rounded-[var(--hui-round)]",
            "motion-safe:[transform:translateX(calc(var(--hui-way)*var(--hui-now-left)))] motion-reduce:[transform:translateX(calc(var(--hui-way)*var(--hui-rest-left)))]",
            // G11: a press shrinks the panel about the middle of what shows of it. `scale` is a
            // property of its own, so it keeps its own clock, and `:active` reaches up from the link.
            "motion-safe:[transform-origin:calc(50%-0.5*var(--hui-way)*var(--hui-now-spare))_50%] motion-reduce:[transform-origin:calc(50%-0.5*var(--hui-way)*var(--hui-rest-spare))_50%]",
            "active:[scale:0.97] motion-reduce:[transition:scale_140ms_cubic-bezier(0.23,1,0.32,1)]",
            active === null
              ? "motion-safe:[transition:transform_420ms_cubic-bezier(0.34,1.4,0.64,1),scale_140ms_cubic-bezier(0.23,1,0.32,1)]"
              : "motion-safe:[transition:transform_260ms_cubic-bezier(0.23,1,0.32,1),scale_140ms_cubic-bezier(0.23,1,0.32,1)]",
          ].join(" ")}
          style={
            {
              width: `${round(wide)}%`,
              ...vars(i, null, "rest"),
              ...vars(i, active, "now"),
              "--hui-round": `${radius}px`,
            } as React.CSSProperties
          }
        >
          <a
            href={href}
            draggable={false}
            // From a move, not from entering: a page that scrolls under a still cursor would enter too,
            // and take the panel from whoever is tabbing.
            onPointerMove={(event) => {
              // G7: a finger is not a cursor, on any device.
              if (hovered === i || event.pointerType === "touch") return;
              if (window.matchMedia(FINE_POINTER).matches) setHovered(i);
            }}
            onPointerDown={(event) => {
              // Pressing takes over from the keyboard: no focus event follows to say so.
              setFocused(null);
              if (event.pointerType !== "touch" && window.matchMedia(FINE_POINTER).matches) {
                setHovered(i);
              }
              if (event.pointerType !== "touch" || !event.isPrimary) return;
              window.clearTimeout(step.current);
              press.current = { index: i, open: false };
              step.current = window.setTimeout(startPress, PRESS_WAIT_MS);
            }}
            onPointerUp={(event) => endPress(event, false)}
            onPointerCancel={(event) => endPress(event, true)}
            onFocus={(event) => {
              // G9: a mouse click focuses too, and must not hold it.
              if (!event.currentTarget.matches(":focus-visible")) return;
              setFocused(i);
              // And the keyboard takes over from a cursor left lying on another panel.
              setHovered(null);
            }}
            onBlur={() => setFocused(null)}
            className={[
              "group/panel pointer-events-auto absolute inset-0 block overflow-clip rounded-[var(--hui-round)] [-webkit-tap-highlight-color:transparent]",
              "motion-safe:[transform:translateX(calc(-1*var(--hui-way)*var(--hui-now-spare)))] motion-reduce:[transform:translateX(calc(-1*var(--hui-way)*var(--hui-rest-spare)))]",
              `motion-safe:transition-transform ${timing}`,
              "focus-visible:outline-none",
              active !== null && active !== i ? "motion-reduce:opacity-60" : "",
              "motion-reduce:[transition:opacity_200ms_ease]",
            ].join(" ")}
          >
            <span
              className={[
                "absolute inset-0 block *:block *:size-full *:object-cover",
                "motion-safe:[transform:translateX(calc(0.5*var(--hui-way)*var(--hui-now-spare)))] motion-reduce:[transform:translateX(calc(0.5*var(--hui-way)*var(--hui-rest-spare)))]",
                `motion-safe:transition-transform ${timing}`,
              ].join(" ")}
            >
              {picture}
            </span>
            <span
              className={[
                "absolute inset-x-0 bottom-0 block",
                "motion-safe:[transform:translateX(calc(var(--hui-way)*var(--hui-now-spare)))] motion-reduce:[transform:translateX(calc(var(--hui-way)*var(--hui-rest-spare)))]",
                `motion-safe:transition-transform ${timing}`,
                labelClassName,
              ].join(" ")}
            >
              <span
                className={`block whitespace-nowrap [transition:opacity_180ms_ease] ${
                  active !== null && active !== i ? "motion-safe:opacity-0" : ""
                }`}
              >
                {label}
              </span>
              {detail != null && (
                <span
                  className={`block whitespace-nowrap [transition:opacity_180ms_ease] ${
                    active === i ? "motion-safe:opacity-100 motion-reduce:opacity-0" : "opacity-0"
                  }`}
                >
                  {detail}
                </span>
              )}
            </span>
            {/* Around what shows of the panel. White inside dark, to be seen on any picture. */}
            <span
              aria-hidden="true"
              className="absolute inset-y-0 end-0 start-[var(--hui-now-spare)] hidden rounded-[var(--hui-round)] shadow-[inset_0_0_0_2px_#fff,inset_0_0_0_4px_rgb(0_0_0/0.6)] group-focus-visible/panel:block motion-reduce:start-[var(--hui-rest-spare)]"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
