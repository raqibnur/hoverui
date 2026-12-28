"use client";

import * as React from "react";

type CipherCardProps = Omit<React.ComponentPropsWithoutRef<"a">, "color" | "children"> & {
  /**
   * The element to render. Pass `a` when the card is the link, so its own focus scans it. As a
   * `div` it has no keyboard path, so use that only for a card that is not a control.
   */
  as?: "div" | "a";
  /**
   * The card: one element with its own background and radius. It fills this box. Put no links or
   * buttons in it: the part that has turned to code cannot be pressed.
   */
  children: React.ReactElement;
  /** Colour of the scan line and its dust. The code takes this box's text colour. */
  color?: string;
};

/** How quickly the line closes on where it is going: about a third of the time it takes. */
const TRACK_TAU = 45;
const RETURN_TAU = 140;
/** How long a finger has to stay first, because every scroll begins as a press too. */
const PRESS_WAIT_MS = 70;
/** How long a tap holds the line, so that there is time to see the code. */
const PRESS_HOLD_MS = 600;
/** How long the code keeps changing for the keyboard, before it holds still. */
const FOCUS_HOLD_MS = 2600;
/** The fade that stands in for all of this under reduced motion. */
const FADE_MS = 200;
/** Room around the card for the dust. */
const BLEED = 24;
/** One character's box, and one speck of the torn edge, in px. */
const CELL_X = 8.5;
const CELL_Y = 13;
const SPECK = 2;
/** Specks of dust let go in a second. */
const DUST = 150;

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const LETTERS = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ#$%&*+=/<>?!";

/** The same three numbers always give the same answer, from 0 to 1. */
const chance = (a: number, b: number, c: number) => {
  let n = Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

type Speck = { x: number; y: number; dx: number; dy: number; age: number; life: number };

/**
 * The cursor is a scanner. To its left the card is a card; to its right it is only
 * characters. The line between the two crumbles, and lets go of a little dust. Leave, and
 * the line runs back to the right edge and puts the card together again.
 *
 * The card is cut with `clip-path` and never redrawn. The code, the crumbling edge and the
 * dust are on one canvas, drawn only while the card is being scanned.
 *
 * G8: at rest it is the whole card, on every device. A finger is a scanner too: it can slide
 * sideways, and vertical swipes stay with the page. Inside something that scrolls sideways,
 * pass `touchAction: "auto"` in `style`, and it answers a press alone.
 */
export function CipherCard({
  as = "div",
  color = "currentColor",
  className,
  children,
  ...props
}: CipherCardProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);
  const face = React.useRef<HTMLSpanElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  /** Kept apart, so that one ending never cancels another. Each is an x on the page. */
  const cursor = React.useRef<number | null>(null);
  const finger = React.useRef<{ x: number; since: number } | null>(null);
  const focused = React.useRef(false);
  const focusedAt = React.useRef(0);
  const step = React.useRef<number | undefined>(undefined);
  /** The line: where it is and where it is going, as a share of the width. 1 is off the card. */
  const line = React.useRef({ at: 1, to: 1, then: 0 });
  const dust = React.useRef<Speck[]>([]);
  const ink = React.useRef({ code: "", glow: "", font: "" });
  const frame = React.useRef(0);
  const side = React.useRef(0);
  const fade = React.useRef<number | undefined>(undefined);

  const cut = () => {
    const el = face.current;
    if (!el) return;
    const { at } = line.current;
    // Only the right side is cut, so a shadow or a ring on the card is left alone.
    el.style.clipPath = at < 1 ? `inset(-40px ${((1 - at) * 100).toFixed(3)}% -40px -40px)` : "";
  };

  /** Whole again. Nothing is kept: not the loop, nor the canvas, nor its box. */
  const letGo = () => {
    cancelAnimationFrame(frame.current);
    window.clearTimeout(fade.current);
    frame.current = 0;
    dust.current = [];
    line.current.at = line.current.to = 1;
    cut();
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
    const x = Math.floor(Math.max(0, Math.min(BLEED, box.left, document.documentElement.clientWidth - box.right)));
    side.current = x;
    Object.assign(el.style, {
      display: "block",
      left: `${-x}px`,
      top: `${-BLEED}px`,
      width: `calc(100% + ${x * 2}px)`,
      height: `calc(100% + ${BLEED * 2}px)`,
    });
    const style = getComputedStyle(el);
    ink.current = { code: style.color, glow: style.borderTopColor, font: style.fontFamily };
  };

  const draw = (time: number, passed: number, still: boolean) => {
    const el = canvas.current;
    const box = root.current;
    const pen = el?.getContext("2d");
    if (!el || !box || !pen) return;
    const { offsetWidth: w, offsetHeight: h } = box;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const beside = side.current;
    const width = Math.round((w + beside * 2) * ratio);
    const height = Math.round((h + BLEED * 2) * ratio);
    if (el.width !== width || el.height !== height) {
      el.width = width;
      el.height = height;
    }
    pen.setTransform(ratio, 0, 0, ratio, beside * ratio, BLEED * ratio);
    pen.clearRect(-beside, -BLEED, w + beside * 2, h + BLEED * 2);
    const x = still ? 0 : line.current.at * w;

    // The code. Each character keeps its own time, so the block never blinks as one.
    pen.save();
    pen.beginPath();
    pen.rect(x, 0, w - x, h);
    pen.clip();
    pen.font = `500 11px ${ink.current.font}`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = ink.current.code;
    const columns = Math.floor(w / CELL_X);
    const rows = Math.floor(h / CELL_Y);
    const left = (w - columns * CELL_X) / 2;
    const top = (h - rows * CELL_Y) / 2;
    for (let column = Math.max(0, Math.floor((x - left) / CELL_X)); column < columns; column++) {
      const cx = left + (column + 0.5) * CELL_X;
      // Fresh off the line it is bright, and then it settles down.
      const fresh = still ? 0 : Math.max(0, 1 - (cx - x) / 56);
      for (let row = 0; row < rows; row++) {
        const own = chance(column, row, 0);
        const turn = still ? 0 : Math.floor(time / (220 + own * 1500) + own * 9);
        const bright = chance(column, row, turn + 500) > 0.9 ? 1 : 0.42;
        pen.globalAlpha = Math.min(1, bright + fresh * 0.5);
        pen.fillText(
          LETTERS[Math.floor(chance(column, row, turn) * LETTERS.length)],
          cx,
          top + (row + 0.5) * CELL_Y,
        );
      }
    }
    pen.restore();
    if (still) return;

    // Nothing of the line is left by the time it reaches the edge of the card.
    const lit = Math.min(1, (w - x) / 20);
    pen.fillStyle = ink.current.glow;

    // The edge crumbles: thick at the line, thinning out over the code.
    const flicker = Math.floor(time / 70);
    pen.globalAlpha = lit;
    for (let row = 0; row * SPECK < h; row++) {
      for (let column = -5; column < 14; column++) {
        const odds = column < 0 ? 0.75 * Math.exp(column / 1.6) : Math.exp(-column / 4.5);
        if (chance(column + 60, row, flicker) < odds) {
          pen.fillRect(x + column * SPECK, row * SPECK, SPECK, SPECK);
        }
      }
    }

    // The dust drifts off to the right, and is gone before it gets far.
    const specks = dust.current;
    for (let due = (passed / 1000) * DUST * lit; due > 0; due--) {
      if (due < 1 && Math.random() > due) break;
      specks.push({
        x: x + Math.random() * 12,
        y: Math.random() * h,
        dx: 30 + Math.random() * 130,
        dy: (Math.random() - 0.5) * 26,
        age: 0,
        life: 500 + Math.random() * 900,
      });
    }
    dust.current = specks.filter((speck) => (speck.age += passed) < speck.life);
    for (const speck of dust.current) {
      const t = speck.age / 1000;
      pen.globalAlpha = (1 - speck.age / speck.life) * 0.9;
      pen.fillRect(speck.x + speck.dx * t, speck.y + speck.dy * t, 2, 2);
    }

    // The line itself, with its light on both sides.
    pen.globalAlpha = lit * 0.28;
    pen.fillRect(x - 5, 0, 10, h);
    pen.globalAlpha = lit * 0.95;
    pen.fillStyle = "#fff";
    pen.fillRect(x - 0.75, 0, 1.5, h);
    pen.globalAlpha = 1;
  };

  const tick = (time: number) => {
    const state = line.current;
    const passed = Math.min(50, Math.max(0, time - state.then));
    state.then = time;
    const tau = state.to === 1 ? RETURN_TAU : TRACK_TAU;
    state.at += (state.to - state.at) * (1 - Math.exp(-passed / tau));
    if (state.to === 1 && state.at > 0.998) {
      letGo();
      return;
    }
    cut();
    const alone = focused.current && cursor.current === null && !finger.current?.since;
    const there = Math.abs(state.to - state.at) < 0.002;
    if (alone && there && time - focusedAt.current > FOCUS_HOLD_MS) {
      // The keyboard has seen it move. From here on it holds one picture, with no dust.
      dust.current = [];
      state.at = state.to;
      cut();
      draw(time, 0, false);
      frame.current = 0;
      return;
    }
    draw(time, passed, false);
    frame.current = requestAnimationFrame(tick);
  };

  /** Whatever still holds the line: a finger, the cursor, focus in the middle, or nothing. */
  const settle = () => {
    const box = root.current;
    const el = canvas.current;
    if (!box || !el) return;
    const x = finger.current?.since ? finger.current.x : cursor.current;
    const on = x !== null || focused.current;
    const was = box.hasAttribute("data-hui-on");
    box.toggleAttribute("data-hui-on", on);
    const state = line.current;
    if (window.matchMedia(REDUCED).matches) {
      // G10: no line and no dust. The card fades to its code and back, in the classes below.
      if (on && !was) {
        // Laid out while it is still clear, so that it has something to fade in from.
        letGo();
        box.removeAttribute("data-hui-on");
        open();
        draw(0, 0, true);
        box.setAttribute("data-hui-on", "");
      } else if (!on && was) {
        fade.current = window.setTimeout(letGo, FADE_MS + 50);
      }
      return;
    }
    if (x !== null) {
      const { left, width } = box.getBoundingClientRect();
      // Short of 1, which means off the card and letting go.
      state.to = Math.min(0.995, Math.max(0, (x - left) / width));
    } else {
      state.to = focused.current ? 0.5 : 1;
    }
    if (!frame.current && state.at !== state.to) {
      if (state.at === 1) open();
      state.then = performance.now();
      frame.current = requestAnimationFrame(tick);
    }
  };

  /** The effect below runs once, and calls whichever version of these is the latest. */
  const latest = React.useRef({ settle, letGo, draw });
  React.useEffect(() => {
    latest.current = { settle, letGo, draw };
  });

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia(REDUCED);
    // Asked for part way through, it changes over here and now.
    const changed = () => {
      latest.current.letGo();
      el.removeAttribute("data-hui-on");
      latest.current.settle();
    };
    reduced.addEventListener("change", changed);
    // A picture that is holding still has no loop to notice that the card changed size.
    const sized = new ResizeObserver(() => {
      if (frame.current || !el.hasAttribute("data-hui-on")) return;
      latest.current.draw(performance.now(), 0, reduced.matches);
    });
    sized.observe(el);
    return () => {
      reduced.removeEventListener("change", changed);
      sized.disconnect();
      window.clearTimeout(step.current);
      cursor.current = finger.current = null;
      focused.current = false;
      el.removeAttribute("data-hui-on");
      latest.current.letGo();
    };
  }, []);

  const comeToFinger = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    settle();
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is, and still plays. A scroll was not one.
    if (!finger.current.since && !cancelled) comeToFinger();
    const left = cancelled ? 0 : Math.max(0, PRESS_HOLD_MS - (performance.now() - finger.current.since));
    step.current = window.setTimeout(() => {
      finger.current = null;
      settle();
    }, left);
  };

  return (
    <Tag
      // Otherwise a browser picks the link up when it is moved slowly, and the scan stops there.
      draggable={false}
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: this path is for a cursor. A finger has its own below, on any device.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        cursor.current = event.clientX;
        settle();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // A press takes over from the keyboard, and the browser may send no focus event for it.
        if (focused.current) {
          focused.current = false;
          settle();
        }
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        finger.current = { x: event.clientX, since: 0 };
        step.current = window.setTimeout(comeToFinger, PRESS_WAIT_MS);
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        if (event.pointerType === "touch") {
          if (!finger.current || !event.isPrimary) return;
          finger.current.x = event.clientX;
          if (finger.current.since && !window.matchMedia(REDUCED).matches) settle();
        } else if (cursor.current !== null) {
          cursor.current = event.clientX;
          if (!window.matchMedia(REDUCED).matches) settle();
        }
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(true);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        // A finger leaves the moment it lifts, and has already been dealt with.
        if (event.pointerType === "touch" || cursor.current === null) return;
        cursor.current = null;
        settle();
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: a click focuses too, and must not leave the line in the middle.
        if (event.target !== event.currentTarget || !event.target.matches(":focus-visible")) return;
        focused.current = true;
        focusedAt.current = performance.now();
        settle();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = false;
        settle();
      }}
      className={[
        "group/cipher block [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the card is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        touchAction: "pan-y pinch-zoom",
        ...props.style,
        // Pinned after the consumer's style: the code is laid exactly over this box.
        position: "relative",
        isolation: "isolate",
      }}
    >
      <span
        ref={face}
        className="block size-full *:size-full motion-reduce:[transition:opacity_200ms_ease] motion-reduce:group-data-[hui-on]/cipher:opacity-0"
      >
        {children}
      </span>
      <canvas
        ref={canvas}
        aria-hidden="true"
        width={0}
        height={0}
        className="pointer-events-none absolute hidden max-w-none font-mono motion-reduce:opacity-0 motion-reduce:[transition:opacity_200ms_ease] motion-reduce:group-data-[hui-on]/cipher:opacity-100"
        // There is no border. This is only somewhere for the browser to work the colour out.
        style={{ borderTopColor: color }}
      />
    </Tag>
  );
}
