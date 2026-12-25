"use client";

import * as React from "react";

type ElectricBorderCardProps = React.ComponentPropsWithoutRef<"div"> & {
  /** Colour of the current. Any CSS colour. A light one on a dark card looks the most alive. */
  color?: string;
  /** How far the sparks stray from the edge, in px. */
  reach?: number;
};

const STRIKE_MS = 260;
const DRAIN_MS = 420;
/** `cubic-bezier(0.23, 1, 0.32, 1)`, near enough, for a canvas that cannot take the real one. */
const easeOut = (t: number) => 1 - (1 - t) ** 5;

/** Space between points along the edge, in px. Wider than this and the jags go soft. */
const STEP = 2;
/** Room around the card for sparks that stray outwards. */
const roomFor = (reach: number) => Math.ceil(12 + reach * 2.5);
/** How close to the edge the cursor has to be before the sparks lean towards it. */
const PULL = 90;

/** On touch: how much of the card is on screen first, for how long, and how long it plays. */
const IN_VIEW = 0.6;
const SEEN_WAIT_MS = 200;
/** One that stops short of that, being too tall or clipped, plays this long after it stops. */
const IN_VIEW_WAIT_MS = 500;
const SEEN_HOLD_MS = 2600;
/** How long it sparks for the keyboard. Then only the line stays lit, for as long as focus does. */
const FOCUS_HOLD_MS = 2600;

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** A fixed table of random numbers, so that noise costs a lookup and not a calculation. */
const TABLE = (() => {
  let seed = 7;
  return Float32Array.from({ length: 4096 }, () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  });
})();
const pick = (cell: number, row: number, seed: number) =>
  TABLE[(cell * 157 + row * 1013 + seed * 379) & 4095];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Noise that changes over time and joins up with itself, because the edge is a loop.
 * `at` runs from 0 to 1 around the card, and `cells` is how many bumps fit in one lap.
 */
const loopNoise = (at: number, cells: number, time: number, seed: number) => {
  const x = at * cells;
  const cell = Math.floor(x);
  const row = Math.floor(time);
  const fx = smooth(x - cell);
  const a = cell % cells;
  const b = (cell + 1) % cells;
  return mix(
    mix(pick(a, row, seed), pick(b, row, seed), fx),
    mix(pick(a, row + 1, seed), pick(b, row + 1, seed), fx),
    smooth(time - row),
  );
};

/** Points along a rounded rectangle, clockwise from the top left, each with its way out. */
type Edge = { width: number; height: number; length: number; points: Float32Array };
const EACH = 4;
const traceEdge = (width: number, height: number, corner: number): Edge => {
  const r = Math.min(corner, width / 2, height / 2);
  const out: number[] = [];
  const starts = [[r, 0], [width, r], [width - r, height], [0, height - r]];
  starts.forEach(([x, y], side) => {
    const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][side];
    const [nx, ny] = [dy, -dx];
    const straight = (side % 2 ? height : width) - 2 * r;
    const steps = Math.max(1, Math.round(straight / STEP));
    for (let i = 0; i < steps; i++) {
      const d = (i / steps) * straight;
      out.push(x + dx * d, y + dy * d, nx, ny);
    }
    const turns = Math.max(1, Math.round((r * Math.PI) / 2 / STEP));
    const cx = x + dx * straight - nx * r;
    const cy = y + dy * straight - ny * r;
    for (let i = 0; i < turns; i++) {
      const a = ((i / turns) * Math.PI) / 2;
      const ox = nx * Math.cos(a) + dx * Math.sin(a);
      const oy = ny * Math.cos(a) + dy * Math.sin(a);
      out.push(cx + ox * r, cy + oy * r, ox, oy);
    }
  });
  return { width, height, length: 2 * (width + height) - (8 - 2 * Math.PI) * r, points: Float32Array.from(out) };
};

/**
 * A live wire round the card. The current strikes at the point of the edge the cursor
 * crossed, runs both ways until it meets itself, crackles for as long as the cursor stays,
 * and drains out through the point it leaves by.
 *
 * It is drawn on a canvas: two jagged lines that wander about the edge, over a straight one.
 * An SVG turbulence filter makes the same picture and works out noise for every pixel of the
 * card on every frame. This works it out for a few hundred points, and only while it is live.
 *
 * At rest there is a thin line and nothing is running, so the card looks finished without a
 * cursor. Where there is no hover, the first time it is on screen it plays once.
 */
export function ElectricBorderCard({
  color = "currentColor",
  reach = 7,
  className,
  children,
  ...props
}: ElectricBorderCardProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  /** Kept apart, so that one ending never cancels another. */
  const hovering = React.useRef(false);
  const focused = React.useRef(false);
  /** Focus has had its sparks. */
  const spent = React.useRef(false);
  const calm = React.useRef<number | undefined>(undefined);
  const seen = React.useRef(false);
  /** The cursor, from the card's top left. Null when it is not what is holding the current. */
  const cursor = React.useRef<{ x: number; y: number } | null>(null);
  /** How much of the edge is live, and the tween that is changing it. */
  const charge = React.useRef({ now: 0, from: 0, to: 0, began: 0, centre: 0 });
  const edge = React.useRef<Edge | null>(null);
  const frame = React.useRef(0);
  const bleed = React.useRef({ x: 0, y: 0 });
  const strayed = React.useRef(reach);
  React.useEffect(() => {
    strayed.current = reach;
  }, [reach]);

  const measure = () => {
    const el = root.current;
    if (!el) return null;
    const { offsetWidth: width, offsetHeight: height } = el;
    if (!width || !height) return null;
    if (edge.current?.width !== width || edge.current.height !== height) {
      edge.current = traceEdge(width, height, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
    }
    return edge.current;
  };

  /** Where on the edge is nearest to this point, from 0 to 1 round the card. */
  const nearest = (x: number, y: number) => {
    const at = measure()?.points;
    if (!at) return 0;
    let best = 0;
    let least = Infinity;
    for (let i = 0; i < at.length; i += EACH) {
      const gap = (at[i] - x) ** 2 + (at[i + 1] - y) ** 2;
      if (gap < least) [least, best] = [gap, i];
    }
    return best / at.length;
  };

  /** Nothing left to draw, so nothing is kept: neither the loop nor the canvas, nor its box. */
  const letGo = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    Object.assign(charge.current, { now: 0, from: 0, to: 0 });
    const el = canvas.current;
    if (!el) return;
    el.width = el.height = 0;
    el.style.display = "";
  };

  /** Sideways it takes only what the page has to spare, so the page never scrolls because of it. */
  const open = () => {
    const el = canvas.current;
    const box = root.current?.getBoundingClientRect();
    if (!el || !box) return;
    const y = roomFor(strayed.current);
    const x = Math.floor(Math.max(0, Math.min(y, box.left, document.documentElement.clientWidth - box.right)));
    bleed.current = { x, y };
    Object.assign(el.style, {
      display: "block",
      left: `${-x}px`,
      top: `${-y}px`,
      width: `calc(100% + ${x * 2}px)`,
      height: `calc(100% + ${y * 2}px)`,
    });
  };

  const draw = (time: number) => {
    const el = canvas.current;
    const trace = measure();
    const pen = el?.getContext("2d");
    if (!el || !trace || !pen) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const { x: side, y: over } = bleed.current;
    const width = Math.round((trace.width + side * 2) * ratio);
    const height = Math.round((trace.height + over * 2) * ratio);
    if (el.width !== width || el.height !== height) {
      el.width = width;
      el.height = height;
    }
    pen.setTransform(ratio, 0, 0, ratio, side * ratio, over * ratio);
    pen.clearRect(-side, -over, trace.width + side * 2, trace.height + over * 2);
    pen.lineJoin = "round";
    pen.lineCap = "round";
    pen.strokeStyle = getComputedStyle(el).color;

    const { points } = trace;
    const count = points.length / EACH;
    const { now, centre } = charge.current;
    const half = Math.ceil((count / 2) * now);
    const whole = now >= 1;
    const seconds = time / 1000;
    const pull = cursor.current;

    /** One line round the live part of the edge, straying by `far` px. */
    const line = (far: number, seed: number) => {
      pen.beginPath();
      for (let step = -half; step <= half; step++) {
        const i = (((Math.round(centre * count) + step) % count) + count) % count;
        const at = i / count;
        const [x, y, nx, ny] = [points[i * EACH], points[i * EACH + 1], points[i * EACH + 2], points[i * EACH + 3]];
        let away = 0;
        let along = 0;
        if (far) {
          // Mostly quiet, with a few stretches that flare, and those move about.
          const flare = Math.max(0, loopNoise(at, Math.max(3, Math.round(trace.length / 110)), seconds * 1.6, seed + 40));
          let size = 1;
          let wave = 44;
          for (let octave = 0; octave < 5; octave++) {
            const cells = Math.max(3, Math.round(trace.length / wave));
            away += loopNoise(at, cells, seconds * (3 + octave * 2.5), seed + octave) * size;
            along += loopNoise(at, cells, seconds * (3 + octave * 2.5), seed + octave + 20) * size;
            size *= 0.7;
            wave /= 2;
          }
          const lively = far * (0.4 + flare * 1.3);
          // Leaning inwards, where the card is behind them whatever the page is.
          away = (away - 0.45) * lively;
          along *= lively * 0.6;
          if (pull) {
            // It reaches for the cursor, from whichever part of the edge is close.
            const near = Math.max(0, 1 - Math.hypot(pull.x - x, pull.y - y) / PULL);
            away -= near * near * far * 1.8;
          }
          // Both ends of the live part stay on the edge.
          if (!whole) {
            const end = Math.min(1, (half - Math.abs(step)) / 9);
            away *= end;
            along *= end;
          }
        }
        const px = x + nx * (away - 1) - ny * along;
        const py = y + ny * (away - 1) + nx * along;
        if (step === -half) pen.moveTo(px, py);
        else pen.lineTo(px, py);
      }
    };
    /** Wide and faint under narrow and bright, which glows without a blur to work out. */
    const stroke = (layers: number[][]) => {
      for (const [thick, strength] of layers) {
        pen.lineWidth = thick;
        pen.globalAlpha = strength;
        pen.stroke();
      }
    };
    line(0, 0);
    stroke([[7, 0.12], [4, 0.2], [2, 0.9]]);
    line(strayed.current, 3);
    stroke([[5, 0.14], [1.4, 1]]);
    line(strayed.current * 0.7, 11);
    stroke([[1, 0.8]]);
    // The hottest part of the spark is white.
    pen.strokeStyle = "#fff";
    line(strayed.current, 3);
    stroke([[0.7, 0.75]]);
    pen.globalAlpha = 1;
  };

  const tick = (time: number) => {
    const el = canvas.current;
    const state = charge.current;
    if (!el) return;
    if (focused.current && !root.current?.contains(document.activeElement)) {
      // What had focus was taken off the page, which sends no blur.
      focused.current = false;
      latest.current();
    }
    const rising = state.to > state.from;
    const t = Math.min(1, Math.max(0, (time - state.began) / (rising ? STRIKE_MS : DRAIN_MS)));
    state.now = t === 1 ? state.to : mix(state.from, state.to, easeOut(t));
    if (state.now <= 0 && state.to === 0) {
      letGo();
      return;
    }
    draw(time);
    frame.current = requestAnimationFrame(tick);
  };

  /** Follow whatever is holding the current: the cursor, then focus, then a scroll. */
  const settle = (x?: number, y?: number) => {
    const el = root.current;
    if (!el) return;
    const held = hovering.current || seen.current;
    // For the keyboard the line is lit in CSS, which always knows when focus has gone.
    el.toggleAttribute("data-hui-live", held);
    const live = held || (focused.current && !spent.current);
    const state = charge.current;
    const to = live && !window.matchMedia(REDUCED).matches ? 1 : 0;
    if (state.to === to) return;
    // A whole ring can open anywhere, and so can none. One part way keeps the place it has.
    // The curve is as good as finished well before it is, so nearly counts.
    if (x !== undefined && y !== undefined && (state.now < 0.02 || state.now > 0.98)) {
      state.now = Math.round(state.now);
      state.centre = nearest(x, y);
    }
    state.from = state.now;
    state.to = to;
    state.began = performance.now();
    if (!frame.current) {
      open();
      frame.current = requestAnimationFrame(tick);
    }
  };

  const place = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  /** The effect below runs once, and calls whichever version of this is the latest. */
  const latest = React.useRef(settle);
  React.useEffect(() => {
    latest.current = settle;
  });

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia(REDUCED);
    // Asked for part way through, it stops here and now.
    const changed = () => {
      letGo();
      latest.current();
    };
    reduced.addEventListener("change", changed);
    const stop = () => {
      reduced.removeEventListener("change", changed);
      window.clearTimeout(calm.current);
      hovering.current = focused.current = false;
      el.removeAttribute("data-hui-live");
      letGo();
    };
    if (window.matchMedia(FINE_POINTER).matches || reduced.matches) return stop;

    let timer: number | undefined;
    const play = () => {
      observer.disconnect();
      // Asked again, because this can be minutes after the page loaded.
      if (focused.current || window.matchMedia(REDUCED).matches) return;
      seen.current = true;
      latest.current(el.offsetWidth / 2, 0);
      timer = window.setTimeout(() => {
        seen.current = false;
        latest.current(el.offsetWidth / 2, el.offsetHeight);
      }, SEEN_HOLD_MS);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        // Started again at each step, so a card that is only scrolled past keeps its turn.
        window.clearTimeout(timer);
        const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
        if (!isIntersecting) return;
        timer = window.setTimeout(play, intersectionRatio >= IN_VIEW ? SEEN_WAIT_MS : IN_VIEW_WAIT_MS);
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, IN_VIEW] },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      seen.current = false;
      stop();
    };
  }, []);

  return (
    <div
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: for a cursor only. A finger would leave it on.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        hovering.current = true;
        const { x, y } = (cursor.current = place(event));
        settle(x, y);
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        // Only while there are sparks to lean. With reduced motion there are none.
        if (!hovering.current || !charge.current.to || event.pointerType === "touch") return;
        cursor.current = place(event);
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // A press takes over from the keyboard, and the browser may send no focus event for it.
        if (!focused.current) return;
        focused.current = false;
        settle();
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        if (!hovering.current || event.pointerType === "touch") return;
        hovering.current = false;
        cursor.current = null;
        const { x, y } = place(event);
        settle(x, y);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: a click focuses too, and must not leave it live.
        if (!event.target.matches(":focus-visible")) return;
        focused.current = true;
        spent.current = false;
        window.clearTimeout(calm.current);
        calm.current = window.setTimeout(() => {
          spent.current = true;
          latest.current();
        }, FOCUS_HOLD_MS);
        const box = event.currentTarget.getBoundingClientRect();
        const target = event.target.getBoundingClientRect();
        settle(target.left + target.width / 2 - box.left, target.top + target.height / 2 - box.top);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current || event.currentTarget.contains(event.relatedTarget)) return;
        focused.current = false;
        window.clearTimeout(calm.current);
        settle();
      }}
      className={["group/electric", className].filter(Boolean).join(" ")}
      // Pinned after the consumer's style: the line is laid on this box, between its
      // background and its content. It is not clipped, so that sparks can stray outside.
      style={{ ...props.style, position: "relative", isolation: "isolate" }}
    >
      {/* The line at rest. G10: with reduced motion this is what brightens. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-45 [transition:opacity_420ms_ease] group-data-[hui-live]/electric:opacity-100 group-has-[:focus-visible]/electric:opacity-100 group-data-[hui-live]/electric:[transition-duration:260ms] group-has-[:focus-visible]/electric:[transition-duration:260ms]"
        style={{ color, boxShadow: "inset 0 0 0 1.5px currentColor" }}
      />
      {/* The light it throws, painted once. Only its opacity changes. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 [transition:opacity_420ms_ease] group-data-[hui-live]/electric:opacity-100 group-has-[:focus-visible]/electric:opacity-100 group-data-[hui-live]/electric:[transition-duration:260ms] group-has-[:focus-visible]/electric:[transition-duration:260ms]"
        style={{
          color,
          boxShadow:
            "0 0 22px color-mix(in srgb, currentColor 45%, transparent), inset 0 0 44px color-mix(in srgb, currentColor 34%, transparent)",
        }}
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        width={0}
        height={0}
        className="pointer-events-none absolute -z-10 hidden max-w-none"
        style={{ color }}
      />
      {children}
    </div>
  );
}
