"use client";

import * as React from "react";

export type BoardKey = {
  slug: string;
  title: string;
  group: string;
  /** A 24px line drawing, or up to two letters where there is none. */
  glyph?: string;
  initials: string;
};

/** Everything below is in the drawing's own units; the SVG scales to its column. */
const COLS = 8;
const PITCH = 60;
const KEY = 51;
const KEY_RADIUS = 12;
const KEY_HEIGHT = 15;
/** The screen along the back edge. */
const SCREEN = 58;
const PAD = 17;
const BOARD_RADIUS = 30;
const BOARD_HEIGHT = 26;

/** How far a key comes up directly under the pointer, and how many keys away it still does. */
const LIFT = 30;
const REACH = 2.5;

/** The drawn cursor's one lap of the board. Under 5s, so it never needs a pause button. */
const TOUR_MS = 4600;
const TOUR_DELAY_MS = 700;
/** How long the board lies still after the real pointer leaves before the drawn one is back. */
const RETURN_MS = 800;

/** Isometric: x runs down to the right, y down to the left, z straight up. */
const COS = Math.cos(Math.PI / 6);
const PLANE = "matrix(.866 .5 -.866 .5 0 0)";
const round = (n: number) => Math.round(n * 100) / 100;
const project = (x: number, y: number, z = 0) => [round((x - y) * COS), round((x + y) / 2 - z)];

/** A rounded block's visible side, under a top face that sits at z = 0. */
function side(w: number, d: number, r: number, h: number) {
  const k = r - r / Math.SQRT2;
  // Clockwise along the front, from the rightmost point to the leftmost.
  const front = [
    [w - k, k],
    [w, r],
    [w, d - r],
    [w - r, d],
    [r, d],
    [k, d - k],
  ];
  // A circle lying on the plane is this ellipse on screen, whatever its position.
  const arc = `A${round(r * 1.2247)} ${round(r * 0.7071)} 0 0`;
  const at = (i: number, z: number) => project(front[i][0], front[i][1], z).join(" ");
  return [
    `M${at(0, 0)}${arc} 1 ${at(1, 0)}L${at(2, 0)}${arc} 1 ${at(3, 0)}L${at(4, 0)}${arc} 1 ${at(5, 0)}`,
    `L${at(5, -h)}${arc} 0 ${at(4, -h)}L${at(3, -h)}${arc} 0 ${at(2, -h)}L${at(1, -h)}${arc} 0 ${at(0, -h)}Z`,
  ].join("");
}

type Point = { x: number; y: number };

/** The drawn cursor's lap, in keys. It starts and ends low on a key, clear of its drawing. */
const LAP = { x: 4.35, y: 2.5, rx: 3.1, ry: 1.9, from: 0.7 };
const lap = (turn: number): Point => ({
  x: LAP.x + LAP.rx * Math.cos(LAP.from + turn * 2 * Math.PI),
  y: LAP.y + LAP.ry * Math.sin(LAP.from + turn * 2 * Math.PI),
});
const HOME = lap(0);

const indexAt = ({ x, y }: Point, count: number) => {
  const i = Math.floor(y) * COLS + Math.floor(x);
  return x >= 0 && x < COLS && y >= 0 && i < count ? i : null;
};

/** The key's height for a pointer at `p`: a soft hill, with the key itself a step higher. */
function liftFor(i: number, p: Point | null, count: number) {
  if (!p) return 0;
  const far = Math.hypot((i % COLS) + 0.5 - p.x, Math.floor(i / COLS) + 0.5 - p.y) / REACH;
  const near = Math.max(0, 1 - far);
  const hill = near * near * (3 - 2 * near);
  return round(LIFT * hill * 0.72 + (indexAt(p, count) === i ? LIFT * 0.4 : 0));
}

const cursorAt = (p: Point) => {
  const [x, y] = project(p.x * PITCH, p.y * PITCH, KEY_HEIGHT + LIFT);
  return `translate(${x}px, ${y}px)`;
};

/**
 * The hero's board: every effect in the registry is a key, and the keys hover.
 *
 * The page's rule is that colour only exists under a cursor (docs/DESIGN.md § Thesis), and
 * the board keeps it. A drawn cursor laps the keys once and then waits on one; that key is
 * lit because a cursor is on it. The real pointer takes over the moment it arrives.
 *
 * What moves is separate from what is pointed at. The caps are only drawings; over them, at
 * rest height, lies a sheet of still links, so a key rising can never slip out from under the
 * pointer and flicker. Heights are springs written straight to the caps, and the loop stops
 * when they settle. React only knows which key is lit.
 */
export function Board({ keys }: { keys: BoardKey[] }) {
  const count = keys.length;
  const rows = Math.ceil(count / COLS);
  const home = indexAt(HOME, count) ?? 0;

  const svg = React.useRef<SVGSVGElement>(null);
  const cursor = React.useRef<SVGGElement>(null);
  const caps = React.useRef<(SVGGElement | null)[]>([]);
  const links = React.useRef<(HTMLAnchorElement | null)[]>([]);
  const board = React.useRef<{ point: (p: Point | null) => void; home: () => void } | null>(null);

  const [lit, setLit] = React.useState<number | null>(home);
  const [ringed, setRinged] = React.useState(false);
  /** The one key that Tab stops on. The arrow keys move it. */
  const [stop, setStop] = React.useState(home);

  const x0 = -PAD;
  const y0 = -PAD - SCREEN - 12;
  const width = COLS * PITCH + PAD * 2;
  const depth = rows * PITCH + PAD * 2 + SCREEN + 12;
  const left = project(x0, y0 + depth)[0] - 26;
  const right = project(x0 + width, y0)[0] + 26;
  const top = project(x0, y0)[1] - 22;
  const bottom = project(x0 + width, y0 + depth, -BOARD_HEIGHT)[1] + 26;

  React.useEffect(() => {
    const root = svg.current;
    const arrow = cursor.current;
    if (!root || !arrow) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const now = keys.map((_, i) => liftFor(i, HOME, count));
    const speed = keys.map(() => 0);
    let target: Point | null = HOME;
    let held = false;
    let frame = 0;
    let last = 0;
    let tour = 0;
    let timer: number | undefined;
    let toured = false;

    const tick = (time: number) => {
      const dt = Math.min(0.032, last ? (time - last) / 1000 : 0.016);
      last = time;
      if (tour) {
        const t = Math.min(1, (time - tour) / TOUR_MS);
        // Eases out of its key and back into it, at an even pace in between.
        const at = lap(t - Math.sin(2 * Math.PI * t) / (2 * Math.PI) * 0.7);
        arrow.style.transform = cursorAt(at);
        aim(at);
        if (t === 1) tour = 0;
      }
      let moving = tour > 0;
      for (let i = 0; i < count; i++) {
        let to = liftFor(i, target, count);
        // A press pushes the key home, so a click is something you can see.
        if (held && target && indexAt(target, count) === i) to = 2;
        speed[i] += ((to - now[i]) * 300 - speed[i] * 23) * dt;
        now[i] += speed[i] * dt;
        if (Math.abs(to - now[i]) < 0.05 && Math.abs(speed[i]) < 0.5) {
          now[i] = to;
          speed[i] = 0;
        } else moving = true;
        const cap = caps.current[i];
        if (cap) cap.style.transform = `translateY(${round(-now[i])}px)`;
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    const wake = () => {
      if (!frame && !still.matches) frame = requestAnimationFrame(tick);
    };
    const aim = (p: Point | null) => {
      target = p;
      setLit(p && indexAt(p, count));
    };
    const show = (on: boolean) => {
      arrow.style.opacity = on ? "1" : "0";
    };
    const point = (p: Point | null) => {
      window.clearTimeout(timer);
      toured = true;
      tour = 0;
      show(false);
      aim(p);
      wake();
    };
    const goHome = () => {
      held = false;
      point(null);
      timer = window.setTimeout(() => {
        arrow.style.transform = cursorAt(HOME);
        show(true);
        aim(HOME);
        wake();
      }, RETURN_MS);
    };
    board.current = { point, home: goHome };

    const locate = (event: PointerEvent): Point => {
      const box = root.getBoundingClientRect();
      const x = left + ((event.clientX - box.left) / box.width) * (right - left);
      const y = top + ((event.clientY - box.top) / box.height) * (bottom - top) + KEY_HEIGHT;
      return { x: (y + x / COS / 2) / PITCH, y: (y - x / COS / 2) / PITCH };
    };
    const near = (p: Point) => p.x > -1.2 && p.x < COLS + 1.2 && p.y > -1.2 && p.y < rows + 1.2;
    let inside = false;
    const move = (event: PointerEvent) => {
      // The SVG's box is a rectangle and the board is not: its empty corners are not the board.
      const p = locate(event);
      if (near(p)) {
        inside = true;
        point(p);
      } else if (inside) leave();
    };
    const leave = () => {
      if (!inside) return;
      inside = false;
      goHome();
    };
    const press = (event: PointerEvent) => {
      if (!event.isPrimary || event.button) return;
      move(event);
      held = event.pointerType === "mouse";
      wake();
    };
    const release = (event: PointerEvent) => {
      held = false;
      if (event.pointerType === "mouse") wake();
      else leave();
    };

    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointerdown", press);
    root.addEventListener("pointerup", release);
    root.addEventListener("pointercancel", leave);

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (still.matches || toured) return;
        timer = window.setTimeout(() => {
          toured = true;
          tour = performance.now();
          wake();
        }, TOUR_DELAY_MS);
      },
      { threshold: 0.5 },
    );
    seen.observe(root);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      seen.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointerdown", press);
      root.removeEventListener("pointerup", release);
      root.removeEventListener("pointercancel", leave);
    };
  }, [keys, count, rows, left, right, top, bottom]);

  const onKeyDown = (event: React.KeyboardEvent, i: number) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[event.key];
    const to = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : i + (step ?? 0);
    if (to === i || to < 0 || to >= count) return;
    event.preventDefault();
    links.current[to]?.focus();
  };

  const marks = (which: number[]) =>
    which
      .map((i) => `M${round(21 + (i * (COLS * PITCH - 42)) / (count - 1))} ${-SCREEN / 2 + 5}v6`)
      .join("");
  const name = lit === null ? "Point at a key" : keys[lit].title;
  const note = lit === null ? `${count} effects` : keys[lit].group;

  const viewBox = `${left} ${top} ${round(right - left)} ${round(bottom - top)}`;

  return (
    <div className="hero-board relative">
      {/* A drawing of its own, so the keys moving never repaints it. */}
      <svg aria-hidden viewBox={viewBox} className="pointer-events-none absolute inset-0 size-full overflow-visible [will-change:transform]">
        <defs>
          <pattern id="hb-floor" width={PITCH} height={PITCH} patternUnits="userSpaceOnUse" patternTransform={PLANE}>
            <path d={`M0 .5H${PITCH}M.5 0V${PITCH}`} stroke="var(--rule)" fill="none" />
          </pattern>
          <radialGradient id="hb-fade">
            <stop offset="0.5" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hb-floor-mask" maskUnits="userSpaceOnUse" x={left - 200} y={top - 80} width={right - left + 400} height={bottom - top + 160}>
            <rect x={left - 200} y={top - 80} width={right - left + 400} height={bottom - top + 160} fill="url(#hb-fade)" />
          </mask>
        </defs>
          <rect x={left - 200} y={top - 80} width={right - left + 400} height={bottom - top + 160} fill="url(#hb-floor)" mask="url(#hb-floor-mask)" />
      </svg>
      <svg
        ref={svg}
        viewBox={viewBox}
        role="group"
        aria-label="Every effect, one key each. The arrow keys move between them."
        className="relative block h-auto w-full select-none [will-change:transform] overflow-visible [touch-action:pan-y_pinch-zoom] [-webkit-tap-highlight-color:transparent]"
      >
        <defs>
          <path id="hb-key-side" d={side(KEY, KEY, KEY_RADIUS, KEY_HEIGHT)} />
          <rect id="hb-key-top" width={KEY} height={KEY} rx={KEY_RADIUS} transform={PLANE} />
          <linearGradient id="hb-shade">
            <stop offset="0.44" stopOpacity="0" />
            <stop offset="0.56" stopOpacity="0.13" />
          </linearGradient>
        </defs>

        <g aria-hidden className="pointer-events-none">
          {/* The board: its footprint on the floor, its side, its face. */}
          <g transform={`translate(${project(x0, y0).join(" ")})`}>
            <g transform={`translate(0 ${BOARD_HEIGHT})`}>
              <rect x={-15} y={-15} width={width + 30} height={depth + 30} rx={BOARD_RADIUS + 13} transform={PLANE} className="hb-footprint" />
            </g>
            <path d={side(width, depth, BOARD_RADIUS, BOARD_HEIGHT)} className="hb-line fill-[var(--hb-side)]" />
            <path d={side(width, depth, BOARD_RADIUS, BOARD_HEIGHT)} fill="url(#hb-shade)" />
            <rect width={width} height={depth} rx={BOARD_RADIUS} transform={PLANE} className="hb-line fill-[var(--hb-board)]" />
          </g>

          {/* The screen names the lit key. */}
          <g transform={PLANE}>
            <rect x={4.5} y={-SCREEN - 12} width={COLS * PITCH - 9} height={SCREEN} rx={11} className="hb-line fill-[var(--chrome)]" />
            <text x={20} y={-SCREEN / 2 - 6} className={`hb-name ${lit === null ? "fill-[var(--chrome-mid)]" : "fill-[var(--brand)]"}`}>
              {name}
            </text>
            <text x={COLS * PITCH - 20} y={-SCREEN / 2 - 8} textAnchor="end" className="hb-note fill-[var(--chrome-mid)]">
              {note}
            </text>
            {/* One mark per key, and the lit one's place among them. */}
            <path d={marks(keys.map((_, i) => i))} className="stroke-[var(--chrome-mid)] opacity-45" />
            {lit !== null && <path d={marks([lit])} strokeWidth={3} className="stroke-[var(--brand)]" />}
          </g>

          {keys.map((key, i) => {
            const inset = (PITCH - KEY) / 2;
            const [x, y] = project((i % COLS) * PITCH + inset, Math.floor(i / COLS) * PITCH + inset);
            return (
              <g key={key.slug} transform={`translate(${x} ${y})`} data-on={lit === i || undefined} className="hb-key">
                <use href="#hb-key-top" className="hb-socket" />
                <g
                  ref={(node) => {
                    caps.current[i] = node;
                  }}
                  style={{ transform: `translateY(${-liftFor(i, HOME, count)}px)` }}
                  className="hb-cap"
                >
                  <g transform={`translate(0 ${-KEY_HEIGHT})`}>
                    <use href="#hb-key-side" className="hb-line hb-side" />
                    <use href="#hb-key-side" fill="url(#hb-shade)" />
                    <use href="#hb-key-top" className="hb-line hb-top" />
                    {ringed && lit === i && (
                      <rect x={-4} y={-4} width={KEY + 8} height={KEY + 8} rx={KEY_RADIUS + 4} transform={PLANE} className="hb-ring" />
                    )}
                    <g transform={PLANE}>
                      {key.glyph ? (
                        <path d={key.glyph} transform={`translate(${KEY / 2 - 13} ${KEY / 2 - 13}) scale(1.0833)`} className="hb-glyph" />
                      ) : (
                        <text x={KEY / 2} y={KEY / 2 + 6} textAnchor="middle" className="hb-initials">
                          {key.initials}
                        </text>
                      )}
                    </g>
                  </g>
                </g>
              </g>
            );
          })}
        </g>

        <g transform={`translate(0 ${-KEY_HEIGHT})`}>
          {keys.map((key, i) => (
            <a
              key={key.slug}
              ref={(node) => {
                links.current[i] = node;
              }}
              href={`/effects/${key.slug}`}
              aria-label={key.title}
              tabIndex={i === stop ? 0 : -1}
              draggable={false}
              onKeyDown={(event) => onKeyDown(event, i)}
              onFocus={(event) => {
                if (!event.currentTarget.matches(":focus-visible")) return;
                setStop(i);
                setRinged(true);
                board.current?.point({ x: (i % COLS) + 0.5, y: Math.floor(i / COLS) + 0.5 });
              }}
              onBlur={() => {
                if (!ringed) return;
                setRinged(false);
                board.current?.home();
              }}
              className="outline-none"
            >
              <rect
                x={(i % COLS) * PITCH}
                y={Math.floor(i / COLS) * PITCH}
                width={PITCH}
                height={PITCH}
                transform={PLANE}
                fill="transparent"
              />
            </a>
          ))}
        </g>

        <g ref={cursor} aria-hidden style={{ transform: cursorAt(HOME) }} className="hb-cursor">
          <path d="M0 0 11 35 18.5 21.5 33 17Z" />
        </g>
      </svg>
    </div>
  );
}
