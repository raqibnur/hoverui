"use client";

import * as React from "react";

/** How far to either side of the pointer the blades are pushed, in px. */
const REACH = 150;
/** The furthest a blade lies over, in radians. */
const FLAT = 1.2;
/** A blade is a spring: slightly under-damped, so it overshoots once on the way back up. */
const STIFFNESS = 150;
const DAMPING = 15;
/** How quickly the colour comes, and how slowly it goes, per second. */
const WARM = 14;
const COOL = 1.5;
/** One gust crosses the lawn when it is first seen. How long that takes, in seconds. */
const GUST = 1.7;
/** Steps between the resting colour and the live one. Blades of a step are drawn as one shape. */
const STEPS = 7;

type Rgb = [number, number, number];
/**
 * Back row to front: how tall and wide the blades are, how far apart, and how much of a push
 * they give way to. The short ones in front are stiffest, so a parting never goes bare.
 */
const ROWS = [
  { height: 0.92, width: 5, gap: 4.6, give: 1 },
  { height: 0.74, width: 6, gap: 4.2, give: 0.72 },
  { height: 0.54, width: 7, gap: 4, give: 0.34 },
];
/** Each row's colours, tip then root. */
const COLOURS: Record<"light" | "dark", { rest: [Rgb, Rgb][]; live: [Rgb, Rgb][] }> = {
  light: {
    rest: [
      [[199, 204, 193], [160, 166, 153]],
      [[166, 172, 159], [112, 118, 105]],
      [[128, 134, 121], [58, 62, 51]],
    ],
    live: [
      [[176, 214, 98], [104, 160, 48]],
      [[140, 196, 62], [66, 128, 34]],
      [[108, 176, 48], [34, 84, 24]],
    ],
  },
  dark: {
    rest: [
      [[44, 47, 39], [28, 30, 25]],
      [[60, 64, 54], [32, 35, 29]],
      [[84, 89, 76], [30, 33, 27]],
    ],
    live: [
      [[96, 140, 50], [40, 72, 26]],
      [[128, 184, 62], [48, 92, 30]],
      [[164, 218, 88], [46, 96, 30]],
    ],
  },
};

type Blade = {
  row: number;
  x: number;
  height: number;
  width: number;
  /** How it stands when nothing touches it, in radians. */
  rest: number;
  lean: number;
  speed: number;
  /** 0 at rest, 1 when the pointer has just been through it. */
  warmth: number;
};

/** The same lawn every time: a small seeded generator, so a resize does not reshuffle it. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function sow(width: number, height: number): Blade[] {
  const random = seeded(40);
  return ROWS.flatMap((row, r) =>
    Array.from({ length: Math.ceil(width / row.gap) + 4 }, (_, i) => {
      const x = (i - 2 + random()) * row.gap;
      // Slow waves along the top, a different one for each row, so it is not a hedge.
      const swell = 0.87 + 0.13 * Math.sin(x / (90 + r * 37) + r * 2.1) * Math.sin(x / 41 + r);
      const rest = (random() - 0.5) * 0.5;
      return {
        row: r,
        x,
        height: height * row.height * swell * (0.7 + random() * 0.3),
        width: row.width * (0.75 + random() * 0.5),
        rest,
        lean: rest,
        speed: 0,
        warmth: 0,
      };
    }),
  );
}

const mix = (a: Rgb, b: Rgb, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ")})`;

/**
 * The lawn at the foot of the page. It parts around the pointer, and is green only where the
 * pointer has just been: grey at rest, like everything else here (docs/DESIGN.md § The footer).
 *
 * It listens to its parent element, so the blades answer while the pointer is on something
 * standing in them, and takes no pointer events itself. Nothing runs while nothing moves: the
 * loop stops when the last blade is upright and cool.
 *
 * Touch: a sideways swipe parts it, and a gust crosses once when it is first seen. Reduced
 * motion: no gust and no bending, only the colour.
 */
export function Grass({ className = "" }: { className?: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const ground = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !ground || !context) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let blades: Blade[] = [];
    let paints: CanvasGradient[][] = [];
    let width = 0;
    let height = 0;
    let pointer: { x: number; y: number } | null = null;
    /** Seconds since the gust began, or null when there is none. */
    let gust: number | null = null;
    let frame = 0;
    let last = 0;

    const paint = () => {
      const dark = document.documentElement.classList.contains("dark");
      const { rest, live } = COLOURS[dark ? "dark" : "light"];
      paints = ROWS.map((row, r) =>
        Array.from({ length: STEPS }, (_, step) => {
          const t = step / (STEPS - 1);
          const fill = context.createLinearGradient(0, height * (1 - row.height), 0, height);
          fill.addColorStop(0, mix(rest[r][0], live[r][0], t));
          fill.addColorStop(1, mix(rest[r][1], live[r][1], t));
          return fill;
        }),
      );
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const shapes = ROWS.map(() => Array.from({ length: STEPS }, () => new Path2D()));
      for (const blade of blades) {
        const shape = shapes[blade.row][Math.round(blade.warmth * (STEPS - 1))];
        const { x, height: h, lean } = blade;
        const half = blade.width / 2;
        // The root holds and the tip goes furthest, so it curves over.
        const midX = x + Math.sin(lean * 0.4) * h * 0.55;
        const midY = height - Math.cos(lean * 0.4) * h * 0.55;
        shape.moveTo(x - half, height + 2);
        shape.quadraticCurveTo(midX - half, midY, x + Math.sin(lean) * h, height - Math.cos(lean) * h);
        shape.quadraticCurveTo(midX + half, midY, x + half, height + 2);
      }
      shapes.forEach((steps, r) =>
        steps.forEach((shape, step) => {
          context.fillStyle = paints[r][step];
          context.fill(shape);
        }),
      );
    };

    const tick = (time: number) => {
      // A frame's time can be a little before the event that asked for it, so never below 0.
      const dt = Math.min(0.032, Math.max(0, (time - last) / 1000));
      last = time;
      const still = reduced.matches;
      if (gust !== null) {
        gust += dt;
        if (gust > GUST) gust = null;
      }
      // Only as strong as the pointer is deep in the grass.
      const depth = pointer ? Math.min(1, Math.max(0, (pointer.y + 30) / 70)) : 0;
      const crest = gust === null ? 0 : (gust / GUST) * (width + 500) - 250;
      let moving = gust !== null;

      for (const blade of blades) {
        let target = blade.rest;
        let heat = 0;
        if (pointer && depth) {
          const away = blade.x - pointer.x;
          const near = 1 - Math.abs(away) / REACH;
          if (near > 0) {
            // The front row stands up again right at the pointer, or a slit opens to the ground.
            const front = blade.row === ROWS.length - 1 ? Math.min(1, Math.abs(away) / 45) : 1;
            const push = Math.min(1, near * 1.7) * depth * front;
            target += (Math.sign(away || 1) * FLAT * ROWS[blade.row].give - blade.rest) * push;
            heat = Math.min(1, near * 2) * depth;
          }
        }
        if (gust !== null) {
          const near = 1 - Math.abs(blade.x - crest) / 230;
          if (near > 0) {
            target += 0.75 * near;
            heat = Math.max(heat, near);
          }
        }
        if (still) {
          blade.lean = blade.rest;
        } else {
          blade.speed += ((target - blade.lean) * STIFFNESS - blade.speed * DAMPING) * dt;
          blade.lean += blade.speed * dt;
        }
        const gap = heat - blade.warmth;
        blade.warmth += gap * Math.min(1, (gap > 0 ? WARM : COOL) * dt);
        if (Math.abs(gap) < 0.02) blade.warmth = heat;
        if (
          blade.warmth !== heat ||
          (!still && (Math.abs(target - blade.lean) > 0.002 || Math.abs(blade.speed) > 0.01))
        ) {
          moving = true;
        }
      }
      draw();
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const fit = () => {
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      blades = sow(width, height);
      paint();
      draw();
      wake();
    };

    const move = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };
    // A finger that lifts has left. A mouse button that does has not.
    const up = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") leave();
    };

    const resized = new ResizeObserver(fit);
    resized.observe(canvas);
    const themed = new MutationObserver(() => {
      paint();
      draw();
    });
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (reduced.matches) return;
        gust = 0;
        wake();
      },
      { threshold: 0.6 },
    );
    seen.observe(canvas);

    ground.addEventListener("pointermove", move);
    ground.addEventListener("pointerdown", move);
    ground.addEventListener("pointerup", up);
    ground.addEventListener("pointercancel", leave);
    ground.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      themed.disconnect();
      seen.disconnect();
      ground.removeEventListener("pointermove", move);
      ground.removeEventListener("pointerdown", move);
      ground.removeEventListener("pointerup", up);
      ground.removeEventListener("pointercancel", leave);
      ground.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <canvas ref={ref} aria-hidden className={`pointer-events-none block w-full ${className}`} />
  );
}
