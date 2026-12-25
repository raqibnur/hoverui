"use client";

import * as React from "react";

type BorderTraceButtonProps = React.ComponentPropsWithoutRef<"button"> & {
  /**
   * Colour of the light, the line it draws and the glow it leaves. Defaults to currentColor, so
   * it works on any button without a prop.
   */
  traceColor?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** The lap, the glow, and a moment lit. */
const PRESS_HOLD_MS = 1250;
/** Thickness of the line, in px. */
const LINE = 2;

/**
 * The light: strokes with one leading edge, each shorter than the last. They add up, so it is
 * brightest at the front and fades out behind with no step in it.
 */
const TAIL = [0.26, 0.225, 0.19, 0.155, 0.12, 0.085, 0.05];
/** How far past the closing point the light runs, so that its tail is drawn in after it. */
const OVERRUN = TAIL[0] + 0.02;

type Point = { x: number; y: number };

/**
 * The button's edge as one closed path, clockwise, starting at the place on it nearest `from`.
 * Without `from` it starts at the middle of the top.
 */
function edgePath(width: number, height: number, radius: number, from?: Point) {
  // Half a pixel over the edge. The browser rounds a button to whole pixels and not a path, and
  // a sliver of the button would show outside the line.
  const i = LINE / 2 - 0.5;
  const [l, t, r, b] = [i, i, width - i, height - i];
  const c = Math.max(0, Math.min(radius - i, (r - l) / 2, (b - t) / 2));
  const x = Math.min(Math.max(from?.x ?? width / 2, l + c), r - c);
  const y = Math.min(Math.max(from?.y ?? 0, t + c), b - c);
  // Top, right, bottom, left: where to start on that side, and the corner that ends it.
  const sides = [
    { away: Math.abs((from?.y ?? 0) - t), start: [x, t], corner: [r - c, t, r, t + c] },
    { away: Math.abs((from?.x ?? 0) - r), start: [r, y], corner: [r, b - c, r - c, b] },
    { away: Math.abs((from?.y ?? 0) - b), start: [x, b], corner: [l + c, b, l, b - c] },
    { away: Math.abs((from?.x ?? 0) - l), start: [l, y], corner: [l, t + c, l + c, t] },
  ];
  const first = from ? sides.reduce((best, s, n) => (s.away < sides[best].away ? n : best), 0) : 0;
  const turns = sides.map((_, n) => {
    const [x1, y1, x2, y2] = sides[(first + n) % 4].corner;
    return `L${x1} ${y1}A${c} ${c} 0 0 1 ${x2} ${y2}`;
  });
  return `M${sides[first].start.join(" ")}${turns.join("")}Z`;
}

/**
 * Technique (G4, G5, G12).
 *
 * The light runs along the button's real edge: an SVG path of the same shape, measured as it
 * starts. Its length is called 1, so a dash is a fraction of the lap and moving the dash moves
 * the light. That is what keeps its speed even round the ends and along the sides, which a
 * gradient turning behind a mask cannot do.
 *
 * The lap starts where the cursor crossed the edge. The light draws the line behind it, the line
 * closes where it began, and the glow comes up inside as it does. Then it holds. It never loops.
 *
 * `stroke-dashoffset` is a paint, and G12 makes an exception for it here: one lap, on an area the
 * size of a button. Everything else is opacity.
 *
 * It is all transitions, so leaving halfway fades what has been drawn, and coming back during
 * the fade carries on from there. The line is only wound back once it cannot be seen.
 *
 * G8: at rest it is an ordinary button. On touch a press runs the lap from the edge nearest the
 * finger. G9: so does keyboard focus, from the middle of the top. G10: under reduced motion the
 * finished line and the glow fade in, and nothing travels.
 */
export function BorderTraceButton({
  traceColor = "currentColor",
  className,
  style,
  children,
  ...props
}: BorderTraceButtonProps) {
  const drawing = React.useRef<SVGSVGElement>(null);

  React.useEffect(() => {
    const svg = drawing.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;
    let step: number | undefined;
    let hovering = false;
    let focused = false;
    let pressed = false;
    /** When this press began to play. 0 while it is still waiting, and once it is over. */
    let playedAt = 0;

    /** When the cursor came in, until its first move. 0 once that has been dealt with. */
    let enteredAt = 0;

    /** Fits the path to the button, starting at the side nearest `from`. */
    const fit = (from?: Point) => {
      const box = host.getBoundingClientRect();
      const { offsetWidth, offsetHeight, clientLeft, clientTop } = host;
      // The exact size where nothing is scaling the button. The other one is rounded, and leaves
      // a hairline between the line and the edge.
      const exact = Math.abs(box.width - offsetWidth) < 1;
      const width = exact ? box.width : offsetWidth;
      const height = exact ? box.height : offsetHeight;
      // Over the button's own border, if it has one, rather than inside it.
      Object.assign(svg.style, {
        left: `${-clientLeft}px`,
        top: `${-clientTop}px`,
        width: `${width}px`,
        height: `${height}px`,
      });
      const corner = getComputedStyle(host).borderTopLeftRadius;
      const radius = corner.includes("%")
        ? (parseFloat(corner) / 100) * Math.min(width, height)
        : parseFloat(corner) || 0;
      const d = edgePath(
        width,
        height,
        radius,
        from && { x: from.x - box.left, y: from.y - box.top },
      );
      svg.querySelectorAll("path").forEach((path) => path.setAttribute("d", d));
    };
    /**
     * Gets a new lap ready. Only while the line cannot be seen, or it would jump. The fade is out
     * of sight a little before the line winds itself back, so that is done here as well.
     */
    const ready = (from?: Point) => {
      if (Number(getComputedStyle(svg).opacity) > 0.02) return false;
      svg.querySelectorAll("path").forEach((path) => {
        path.style.transition = "none";
        path.style.strokeDashoffset = "var(--hui-from)";
        void getComputedStyle(path).strokeDashoffset;
        path.style.removeProperty("transition");
        path.style.removeProperty("stroke-dashoffset");
      });
      fit(from);
      return true;
    };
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
      enteredAt = ready({ x: event.clientX, y: event.clientY }) ? performance.now() : 0;
      hovering = true;
      sync();
    };
    const move = (event: PointerEvent) => {
      if (!enteredAt || event.pointerType === "touch") return;
      const late = performance.now() - enteredAt > 50;
      enteredAt = 0;
      const { clientX: x, clientY: y, movementX, movementY } = event;
      if (late || (!movementX && !movementY)) return;
      // A fast cursor is well inside before it is first seen, and only a move says which way it
      // came. Going back that way to the edge is where it crossed. Only the direction is used:
      // browsers do not agree on the unit. The lap is a frame old, so nothing jumps.
      const box = host.getBoundingClientRect();
      const steps = Math.min(
        movementX ? (x - (movementX > 0 ? box.left : box.right)) / movementX : Infinity,
        movementY ? (y - (movementY > 0 ? box.top : box.bottom)) / movementY : Infinity,
      );
      fit({ x: x - steps * movementX, y: y - steps * movementY });
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = false;
      sync();
    };
    const focus = () => {
      // G9: a mouse click focuses too, and must not hold it on.
      if (!host.matches(":focus-visible")) return;
      ready();
      focused = true;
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
      ready({ x: event.clientX, y: event.clientY });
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
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focus", focus);
    host.addEventListener("blur", blur);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", cancel);
    return () => {
      window.clearTimeout(step);
      host.removeAttribute("data-hui-on");
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focus", focus);
      host.removeEventListener("blur", blur);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", cancel);
    };
  }, []);

  /**
   * One dash, `length` long, whose leading edge goes from the start of the path to just past the
   * end of it. The gap is long enough that a second dash never comes round.
   */
  const dash = (length: number) =>
    ({
      strokeDasharray: `${length} 3`,
      "--hui-from": length,
      "--hui-to": length - 1 - OVERRUN,
    }) as React.CSSProperties;
  const runs = [
    "[stroke-dashoffset:var(--hui-from)] group-data-[hui-on]/trace:[stroke-dashoffset:var(--hui-to)]",
    // Leaving: hold still for as long as the fade takes, then wind back out of sight.
    "[transition:stroke-dashoffset_0s_400ms]",
    "group-data-[hui-on]/trace:[transition:stroke-dashoffset_920ms_cubic-bezier(0.4,0.1,0.4,1)]",
  ].join(" ");

  return (
    <button
      {...props}
      style={{ "--hui-trace-color": traceColor, ...style } as React.CSSProperties}
      className={[
        "group/trace relative isolate inline-flex items-center justify-center",
        "[-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* The glow it leaves inside. The shadow never changes, only how much of it shows. */}
      <span
        aria-hidden="true"
        className={[
          "pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 [transition:opacity_400ms_ease]",
          "shadow-[inset_0_0_16px_color-mix(in_oklch,var(--hui-trace-color)_50%,transparent)]",
          "group-data-[hui-on]/trace:opacity-100",
          "motion-safe:group-data-[hui-on]/trace:[transition:opacity_420ms_ease_480ms]",
          "motion-reduce:group-data-[hui-on]/trace:[transition:opacity_180ms_ease]",
        ].join(" ")}
      />
      <svg
        ref={drawing}
        aria-hidden="true"
        fill="none"
        className={[
          "pointer-events-none absolute left-0 top-0 max-w-none overflow-visible opacity-0",
          "[stroke:var(--hui-trace-color)] [filter:drop-shadow(0_0_4px_var(--hui-trace-color))]",
          "[transition:opacity_400ms_ease]",
          "group-data-[hui-on]/trace:opacity-100 group-data-[hui-on]/trace:[transition:opacity_120ms_ease]",
        ].join(" ")}
      >
        {/* The line, drawn out behind the light. */}
        <path
          pathLength={1}
          strokeWidth={LINE}
          className={`opacity-65 ${runs} motion-reduce:[stroke-dashoffset:var(--hui-to)]! motion-reduce:transition-none!`}
          style={dash(1 + OVERRUN)}
        />
        {TAIL.map((length) => (
          <path
            key={length}
            pathLength={1}
            strokeWidth={LINE}
            // A little toward white, as the hot part of a light is.
            className={`opacity-30 [stroke:color-mix(in_oklch,var(--hui-trace-color)_70%,white)] motion-reduce:hidden ${runs}`}
            style={dash(length)}
          />
        ))}
      </svg>
      <span className="relative">{children}</span>
    </button>
  );
}
