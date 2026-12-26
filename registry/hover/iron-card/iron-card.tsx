"use client";

import * as React from "react";

type IronCardProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /** The words to iron. Plain text, because each letter is creased by itself. */
  text: string;
  textClassName?: string;
  /** What the text is: a heading, or a paragraph. */
  as?: "h2" | "h3" | "p";
  /** The iron's handle. Any CSS colour. */
  ironColor?: string;
  /** Anything else on the cloth, under the text. */
  children?: React.ReactNode;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/**
 * How long a finger has to stay before anything answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** A press shorter than this is a tap. It plays the whole thing, which takes `TAP_PLAYS_MS`. */
const TAP_MS = 220;
const TAP_PLAYS_MS = 1900;

/**
 * Where the effect is being pointed at: a place on the screen, "pass" when it should play by
 * itself, for keyboard focus and for a tap, or null for nowhere. A finger comes before the cursor, and the cursor before focus.
 */
type At = { x: number; y: number } | "pass" | null;

function useSlide(root: React.RefObject<HTMLElement | null>, answer: (at: At) => void) {
  const latest = React.useRef({ answer });
  React.useEffect(() => {
    latest.current = { answer };
  });

  React.useEffect(() => {
    const host = root.current;
    if (!host) return;
    const fine = window.matchMedia(FINE_POINTER);
    let cursor: At = null;
    let finger: At = null;
    /** When this touch began to play. 0 while it is still waiting. */
    let since = 0;
    let keys = false;
    let step: number | undefined;

    const settle = () => latest.current.answer((since ? finger : null) ?? cursor ?? (keys ? "pass" : null));
    const play = () => {
      since = performance.now();
      settle();
    };
    const move = (event: PointerEvent) => {
      const at = { x: event.clientX, y: event.clientY };
      if (event.pointerType === "touch") {
        if (!finger || finger === "pass" || !event.isPrimary) return;
        finger = at;
        if (since) settle();
      } else if (fine.matches) {
        cursor = at;
        settle();
      }
    };
    const leave = (event: PointerEvent) => {
      // A finger leaves the moment it lifts, and has its own ending.
      if (event.pointerType === "touch" || !cursor) return;
      cursor = null;
      settle();
    };
    const down = (event: PointerEvent) => {
      // A press takes over from the keyboard, and the browser may send no focus event for it.
      if (keys) {
        keys = false;
        settle();
      }
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      window.clearTimeout(step);
      finger = { x: event.clientX, y: event.clientY };
      since = 0;
      step = window.setTimeout(play, PRESS_WAIT_MS);
    };
    const end = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary || !finger || finger === "pass") return;
      window.clearTimeout(step);
      const cancelled = event.type === "pointercancel";
      // A tap can be over before the wait is. It still plays. A scroll was never a tap.
      if (!since && !cancelled) play();
      const tapped = !cancelled && performance.now() - since < TAP_MS;
      if (tapped) {
        finger = "pass";
        settle();
      }
      step = window.setTimeout(() => {
        finger = null;
        since = 0;
        settle();
      }, tapped ? TAP_PLAYS_MS : 0);
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, which is not this.
      keys = event.target instanceof Element && event.target.matches(":focus-visible");
      settle();
    };
    const blur = () => {
      keys = false;
      settle();
    };

    host.addEventListener("pointerenter", move);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerup", end);
    host.addEventListener("pointercancel", end);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    return () => {
      window.clearTimeout(step);
      latest.current.answer(null);
      host.removeEventListener("pointerenter", move);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerup", end);
      host.removeEventListener("pointercancel", end);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
    };
  }, [root]);
}

const REDUCED = "(prefers-reduced-motion: reduce)";
/** How long the cloth takes to crease again once the iron has gone. */
const RELEASE_MS = 420;
/**
 * By itself the iron goes over the whole text this fast, in px a second. It goes faster if there
 * is so much text that it would take longer than `PASS_S` seconds.
 */
const PASS_SPEED = 860;
const PASS_S = 1.6;
/** How far past the ends of a line it goes, because it trails behind where it is sent. */
const PAST = 44;
const STEAM_MS = 760;

/** The same number for the same place every time, so the server and the browser agree. */
const chance = (a: number, b = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** A slow random surface, from -1 to 1. */
function hills(x: number, y: number) {
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  const fx = smooth(x - cx);
  const fy = smooth(y - cy);
  const top = mix(chance(cx, cy), chance(cx + 1, cy), fx);
  const low = mix(chance(cx, cy + 1), chance(cx + 1, cy + 1), fx);
  return mix(top, low, fy) * 2 - 1;
}
/** The creased cloth as a height. Folds are where the surface turns over, so they are sharp. */
function folds(x: number, y: number) {
  const wx = x + hills(x / 70, y / 70 + 9) * 16;
  const wy = y + hills(x / 70 + 20, y / 70) * 16;
  const big = 1 - Math.abs(hills((wx * 0.8 + wy * 0.6) / 96, (wy * 0.8 - wx * 0.6) / 58 + 3));
  const cross = 1 - Math.abs(hills((wx * 0.5 - wy * 0.86) / 62 + 40, (wy * 0.5 + wx * 0.86) / 88));
  const small = 1 - Math.abs(hills((wx * 0.95 - wy * 0.3) / 30 + 70, (wy * 0.95 + wx * 0.3) / 26));
  return big * 15 + cross * 10 + small * 3;
}

/** Fills a canvas with a round spot that is solid up to `solid` of the way out. */
function soften(canvas: HTMLCanvasElement, size: number, colour: string, solid: number) {
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d");
  if (!pen) return;
  const half = size / 2;
  const spot = pen.createRadialGradient(half, half, half * solid, half, half, half);
  spot.addColorStop(0, `rgb(${colour})`);
  spot.addColorStop(0.5, `rgb(${colour} / 0.5)`);
  spot.addColorStop(1, `rgb(${colour} / 0)`);
  pen.fillStyle = spot;
  pen.fillRect(0, 0, size, size);
}

type Letter = { el: HTMLElement; x: number; y: number };

/** The cloth and the iron on it. It runs only while something moves. */
function lay(root: HTMLElement, cloth: HTMLCanvasElement, air: HTMLCanvasElement, iron: HTMLElement) {
  const seen = cloth.getContext("2d");
  const steam = air.getContext("2d");
  /** Every crease there is, drawn once. */
  const creases = document.createElement("canvas");
  /** Where it has been ironed. */
  const pressed = document.createElement("canvas");
  const worn = pressed.getContext("2d");
  /** The mark that the plate leaves, and one puff of steam. Both are soft at the edge. */
  const mark = document.createElement("canvas");
  const cloud = document.createElement("canvas");

  let width = 0;
  let height = 0;
  let ratio = 1;
  let letters: Letter[] = [];
  let home = { x: 0, y: 0 };
  let plate = { width: 0, height: 0 };
  let at = { x: 0, y: 0, vx: 0, vy: 0, turn: 0 };
  let target: { x: number; y: number } | null = null;
  let route: { points: { x: number; y: number }[]; gone: number; speed: number; done: boolean } | null = null;
  let puffs: { x: number; y: number; drift: number; size: number; age: number }[] = [];
  let owedSteam = 0;
  /** How far the creases have come back, from 0 to 1. Null while the cloth is being ironed. */
  let release: number | null = null;
  let any = false;
  let then = 0;
  let frame = 0;

  const drawCreases = () => {
    creases.width = Math.max(1, Math.round(width));
    creases.height = Math.max(1, Math.round(height));
    const pen = creases.getContext("2d");
    if (!pen) return;
    const { data } = pen.getImageData(0, 0, creases.width, creases.height);
    const picture = new ImageData(new Uint8ClampedArray(data), creases.width, creases.height);
    const wide = creases.width;
    let above = new Float32Array(wide + 1);
    for (let x = 0; x <= wide; x++) above[x] = folds(x, -1);
    for (let y = 0; y < creases.height; y++) {
      const row = new Float32Array(wide + 1);
      for (let x = 0; x <= wide; x++) row[x] = folds(x, y);
      for (let x = 0; x < wide; x++) {
        // Light from the top left: a slope that faces it is lit, and one behind a fold is not.
        const lit = (row[x + 1] - row[x]) * 0.55 + (row[x] - above[x]) * 0.85;
        const i = (y * wide + x) * 4;
        const tone = lit > 0 ? 255 : 0;
        picture.data[i] = picture.data[i + 1] = picture.data[i + 2] = tone;
        picture.data[i + 3] = Math.min(lit > 0 ? 120 : 74, Math.abs(lit) * (lit > 0 ? 150 : 105));
      }
      above = row;
    }
    pen.putImageData(picture, 0, 0);
  };

  const showCloth = () => {
    if (!seen) return;
    seen.setTransform(ratio, 0, 0, ratio, 0, 0);
    seen.clearRect(0, 0, width, height);
    seen.globalCompositeOperation = "source-over";
    seen.globalAlpha = 1;
    seen.drawImage(creases, 0, 0, width, height);
    if (!any) return;
    seen.globalCompositeOperation = "destination-out";
    seen.globalAlpha = release === null ? 1 : 1 - release;
    seen.drawImage(pressed, 0, 0, width, height);
  };

  const showSteam = () => {
    if (!steam) return;
    steam.setTransform(ratio, 0, 0, ratio, 0, 0);
    steam.clearRect(0, 0, width, height);
    for (const { x, y, drift, size, age } of puffs) {
      const t = age / STEAM_MS;
      const reach = size * (0.45 + t * 1.1);
      const cx = x + drift * t;
      const cy = y - 26 * t;
      steam.globalAlpha = 0.62 * Math.min(1, t * 7) * (1 - t) ** 1.4;
      steam.drawImage(cloud, cx - reach, cy - reach, reach * 2, reach * 2);
    }
  };

  const showIron = () => {
    iron.style.transform = `translate3d(${(at.x - home.x).toFixed(1)}px, ${(at.y - home.y).toFixed(1)}px, 0) rotate(${at.turn.toFixed(1)}deg)`;
  };

  /** Leaves the plate's mark where the iron is, and flattens what is under it. */
  const press = () => {
    if (!worn) return;
    any = true;
    worn.setTransform(1, 0, 0, 1, at.x, at.y);
    worn.rotate((at.turn * Math.PI) / 180);
    worn.drawImage(mark, -plate.width * 0.62, -plate.height * 0.68, plate.width * 1.24, plate.height * 1.36);
    for (const { el, x, y } of letters)
      if (((x - at.x) / (plate.width * 0.46)) ** 2 + ((y - at.y) / (plate.height * 0.56)) ** 2 < 1)
        el.setAttribute("data-flat", "");
  };

  const move = (seconds: number) => {
    let to = target ?? home;
    if (route) {
      route.gone += route.speed * seconds;
      let left = route.gone;
      route.done = true;
      to = route.points[route.points.length - 1];
      for (let i = 1; i < route.points.length; i++) {
        const [a, b] = [route.points[i - 1], route.points[i]];
        const far = Math.hypot(b.x - a.x, b.y - a.y);
        if (left < far) {
          route.done = false;
          to = { x: mix(a.x, b.x, left / far), y: mix(a.y, b.y, left / far) };
          break;
        }
        left -= far;
      }
    }
    // The faster it is sent, the tighter it follows, or it would turn back before the end of a line.
    const tight = route ? Math.min(3, route.speed / PASS_SPEED) : 1;
    // Small steps, so that a slow frame cannot throw it off.
    for (let left = seconds; left > 0; left -= 1 / 120) {
      const step = Math.min(left, 1 / 120);
      at.vx += ((to.x - at.x) * 300 * tight * tight - at.vx * 31 * tight) * step;
      at.vy += ((to.y - at.y) * 300 * tight * tight - at.vy * 31 * tight) * step;
      at.x += at.vx * step;
      at.y += at.vy * step;
      // It leans into the way it is pushed.
      const lean = Math.max(-13, Math.min(13, at.vy * 0.022 * (at.vx < 0 ? -1 : 1)));
      at.turn += (lean - at.turn) * Math.min(1, step * 12);
    }
    if (target || route) press();
  };

  const tick = (now: number) => {
    const passed = Math.min(50, now - then);
    then = now;
    move(passed / 1000);
    showIron();

    const speed = Math.hypot(at.vx, at.vy);
    if (target || route) {
      owedSteam += passed * Math.min(1, speed / 260);
      if (owedSteam > 62) {
        owedSteam = 0;
        const seed = now % 977;
        const side = chance(seed) < 0.5 ? -1 : 1;
        puffs.push({
          x: at.x + (chance(seed, 1) - 0.65) * plate.width * 0.8,
          y: at.y + side * plate.height * 0.42,
          drift: -at.vx * 0.05 + (chance(seed, 2) - 0.5) * 16,
          size: 15 + chance(seed, 3) * 13,
          age: 0,
        });
      }
    }
    for (const puff of puffs) puff.age += passed;
    puffs = puffs.filter((puff) => puff.age < STEAM_MS);
    showSteam();

    if (release !== null) release = Math.min(1, release + passed / RELEASE_MS);
    showCloth();
    if (release === 1) smoothOut(null);

    const to = route ? route.points[route.points.length - 1] : (target ?? home);
    const there = Math.hypot(at.x - to.x, at.y - to.y) < 0.2 && speed < 3 && Math.abs(at.turn) < 0.1;
    if (there && (!route || route.done) && !puffs.length && release === null) {
      frame = 0;
      at = { ...at, ...to, vx: 0, vy: 0, turn: 0 };
      showIron();
      return;
    }
    frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (frame || !width) return;
    then = performance.now();
    frame = requestAnimationFrame(tick);
  };

  /** Settles what `release` had got to into the cloth itself. */
  const smoothOut = (next: number | null) => {
    if (worn && release !== null) {
      worn.setTransform(1, 0, 0, 1, 0, 0);
      worn.globalCompositeOperation = "destination-out";
      worn.globalAlpha = release;
      worn.fillRect(0, 0, pressed.width, pressed.height);
      worn.globalCompositeOperation = "source-over";
      worn.globalAlpha = 1;
      if (release === 1) any = false;
    }
    release = next;
  };

  const rest = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    target = route = null;
    puffs = [];
    release = null;
    any = false;
    worn?.setTransform(1, 0, 0, 1, 0, 0);
    worn?.clearRect(0, 0, pressed.width, pressed.height);
    at = { ...home, vx: 0, vy: 0, turn: 0 };
    iron.style.removeProperty("transform");
    for (const { el } of letters) el.removeAttribute("data-flat");
    if (!width) return;
    showCloth();
    showSteam();
  };

  return {
    /** Over the cloth, in screen px. "pass" goes over all of the text. Null puts the iron back. */
    to(next: { x: number; y: number } | "pass" | null) {
      if (!width) return;
      if (next === null) {
        if (!target && !route) return;
        target = route = null;
        if (any) smoothOut(0);
        for (const { el } of letters) el.removeAttribute("data-flat");
        return wake();
      }
      if (release !== null) smoothOut(null);
      if (next === "pass") {
        if (route) return;
        const lines: Letter[][] = [];
        for (const letter of letters) {
          const line = lines[lines.length - 1];
          if (line && Math.abs(line[0].y - letter.y) < 8) line.push(letter);
          else lines.push([letter]);
        }
        // There along one line, back along the next, and then out of the way.
        const points = [
          { x: at.x, y: at.y },
          ...lines.flatMap((line, index) => {
            const ends = [
              { x: line[0].x - PAST, y: line[0].y },
              { x: line[line.length - 1].x + PAST, y: line[0].y },
            ];
            return index % 2 ? ends.reverse() : ends;
          }),
          { ...home },
        ];
        const long = points.reduce(
          (sum, point, i) => (i ? sum + Math.hypot(point.x - points[i - 1].x, point.y - points[i - 1].y) : 0),
          0,
        );
        target = null;
        route = { gone: 0, done: false, speed: Math.max(PASS_SPEED, long / PASS_S), points };
        return wake();
      }
      route = null;
      // It gets out of the way of anything there is to click.
      const under = document.elementFromPoint(next.x, next.y)?.closest("a, button, input");
      if (under && under !== root && root.contains(under)) {
        target = { ...home };
        return wake();
      }
      const box = root.getBoundingClientRect();
      target = { x: next.x - box.left - root.clientLeft, y: next.y - box.top - root.clientTop };
      wake();
    },
    measure() {
      width = root.clientWidth;
      height = root.clientHeight;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      for (const canvas of [cloth, air]) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      plate = { width: iron.offsetWidth, height: iron.offsetHeight };
      pressed.width = Math.round(width);
      pressed.height = Math.round(height);
      soften(mark, plate.width, "0 0 0", 0.62);
      soften(cloud, 64, "255 255 255", 0);
      const box = root.getBoundingClientRect();
      letters = Array.from(root.querySelectorAll<HTMLElement>("[data-hui-letter]"), (el) => {
        // The outer one keeps its place, whatever the letter inside it does.
        const own = (el.parentElement ?? el).getBoundingClientRect();
        return {
          el,
          x: own.left + own.width / 2 - box.left - root.clientLeft,
          y: own.top + own.height / 2 - box.top - root.clientTop,
        };
      });
      home = {
        x: iron.offsetLeft + iron.offsetWidth / 2,
        y: iron.offsetTop + iron.offsetHeight / 2,
      };
      drawCreases();
      rest();
      cloth.style.opacity = "1";
    },
    rest,
  };
}

/** Seen from above, pointing right. */
function Iron({ color }: { color: string }) {
  const id = React.useId();
  return (
    <svg viewBox="0 0 120 84" className="block w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}plate`} x2="0" y2="1">
          <stop stopColor="#fdfefe" />
          <stop offset="0.5" stopColor="#c3cbd1" />
          <stop offset="1" stopColor="#8b969e" />
        </linearGradient>
        <linearGradient id={`${id}body`} x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="0.6" stopColor="#f1f3f2" />
          <stop offset="1" stopColor="#c9d0d1" />
        </linearGradient>
        <linearGradient id={`${id}lit`} x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <path fill="#000" fillOpacity="0.16" d="M18 9h38c30 0 50 19 60 37-10 18-30 37-60 37H18C9 83 6 77 6 70V22c0-7 3-13 12-13Z" />
      <path fill={`url(#${id}plate)`} d="M16 4h40c30 0 51 20 61 38-10 18-31 38-61 38H16C8 80 4 75 4 68V16C4 9 8 4 16 4Z" />
      <path fill={`url(#${id}body)`} d="M19 10h36c25 0 42 16 51 32-9 16-26 32-51 32H19c-6 0-9-3-9-9V19c0-6 3-9 9-9Z" />
      {/* The holes the steam comes out of, the dial, and the handle standing over them. */}
      <path stroke="#5f6b73" strokeWidth="2.6" strokeLinecap="round" d="M110.5 42h.01M105 33.5h.01M105 50.5h.01M97.5 26h.01M97.5 58h.01" />
      <circle cx="86" cy="42" r="8" fill="#d5dadb" />
      <circle cx="86" cy="41" r="7.2" fill="#fff" />
      <path stroke={color} strokeWidth="2.2" strokeLinecap="round" d="M86 41l4-3" />
      <path fill="#000" fillOpacity="0.13" d="M18 35h50c6 0 9 5 9 11s-3 12-9 12H18c-5 0-8-5-8-12s3-11 8-11Z" />
      <path fill={color} d="M18 29h46c7 0 11 5 11 12s-4 12-11 12H18c-6 0-9-5-9-12s3-12 9-12Z" />
      <path fill={`url(#${id}lit)`} d="M18 29h46c7 0 11 5 11 12s-4 12-11 12H18c-6 0-9-5-9-12s3-12 9-12Z" />
      <path stroke="#fff" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" d="M19 34.5h43" />
    </svg>
  );
}

/**
 * Technique (G5, G8, G12).
 *
 * The cloth is one picture of creases, worked out once and laid over everything on the card, so
 * the words are creased with it. The iron follows the cursor on a spring and wears that picture
 * away where it goes. Each letter starts out of line, and lies flat once the iron is on it.
 *
 * At rest nothing runs, and the loop also stops while the iron is held still. When the cursor
 * leaves, the iron goes back to its corner and the creases return. It also goes there when the cursor is on
 * a link or a button, so that it never covers one you are about to press.
 *
 * On touch it follows a finger, and a tap sends it over the text by itself. Inside something that scrolls sideways, pass
 * `touchAction: "auto"` in `style`. G9: so does focus, when something
 * on the card takes it. G10: under reduced motion the letters are always in line and the iron stays
 * in its corner; the creases only fade. Screen readers get the text in one piece.
 */
export function IronCard({
  text,
  textClassName,
  as: Text = "h3",
  ironColor = "#ff5a1f",
  className,
  children,
  ...props
}: IronCardProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const cloth = React.useRef<HTMLCanvasElement>(null);
  const air = React.useRef<HTMLCanvasElement>(null);
  const iron = React.useRef<HTMLSpanElement>(null);
  const job = React.useRef<ReturnType<typeof lay> | null>(null);

  useSlide(root, (at) => {
    root.current?.toggleAttribute("data-hui-on", at !== null);
    if (!window.matchMedia(REDUCED).matches) job.current?.to(at);
  });

  React.useEffect(() => {
    const el = root.current;
    if (!el || !cloth.current || !air.current || !iron.current) return;
    const work = lay(el, cloth.current, air.current, iron.current);
    job.current = work;
    const reduced = window.matchMedia(REDUCED);
    // The creases are drawn when the card is about to be seen, and again if it changes size.
    let near = false;
    let resized: number | undefined;
    let drawn = "";
    const draw = () => {
      drawn = `${el.clientWidth} ${el.clientHeight}`;
      work.measure();
    };
    // Once the size has stopped changing: drawing the creases is too much for every step of it.
    const sized = new ResizeObserver(() => {
      window.clearTimeout(resized);
      resized = window.setTimeout(() => {
        // It reports once when it starts, too, and nothing has changed then.
        const size = `${el.clientWidth} ${el.clientHeight}`;
        if (near && size !== drawn) draw();
      }, 150);
    });
    const coming = new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1].isIntersecting) return;
        near = true;
        coming.disconnect();
        // A font that comes late would move the letters.
        document.fonts.ready.then(() => job.current === work && draw());
      },
      { rootMargin: "200px" },
    );
    coming.observe(el);
    sized.observe(el);
    reduced.addEventListener("change", work.rest);
    return () => {
      coming.disconnect();
      sized.disconnect();
      window.clearTimeout(resized);
      reduced.removeEventListener("change", work.rest);
      work.rest();
      job.current = null;
    };
  }, [text]);

  let count = 0;
  return (
    <div
      {...props}
      ref={root}
      className={["group/iron relative isolate overflow-hidden", className].filter(Boolean).join(" ")}
      style={{ touchAction: "pan-y pinch-zoom", ...props.style }}
    >
      <Text className={textClassName}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {text.split(" ").map((word, place) => (
            <React.Fragment key={place}>
              {place > 0 && " "}
              <span className="inline-block whitespace-nowrap">
                {Array.from(word, (letter, index) => {
                  const seed = ++count;
                  const spread = (salt: number, most: number) =>
                    ((chance(seed, salt) * 2 - 1) * most).toFixed(2);
                  return (
                    <span key={index} className="inline-block">
                      <span
                        data-hui-letter=""
                        className={[
                          "inline-block [transform:var(--hui-crease)] data-flat:[transform:none] motion-reduce:[transform:none]",
                          "[transition:transform_420ms_cubic-bezier(0.23,1,0.32,1)] data-flat:[transition-duration:200ms] motion-reduce:transition-none",
                        ].join(" ")}
                        style={
                          {
                            "--hui-crease": `translate(${spread(1, 0.03)}em, ${spread(2, 0.085)}em) rotate(${spread(3, 11)}deg) skewX(${spread(4, 13)}deg) scaleY(${(1 + Number(spread(5, 0.11))).toFixed(2)})`,
                          } as React.CSSProperties
                        }
                      >
                        {letter}
                      </span>
                    </span>
                  );
                })}
              </span>
            </React.Fragment>
          ))}
        </span>
      </Text>
      {children}
      <canvas
        ref={cloth}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0 [transition:opacity_200ms_ease] motion-reduce:group-data-[hui-on]/iron:!opacity-0"
      />
      <canvas ref={air} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      <span
        ref={iron}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 bottom-3 block w-[clamp(74px,25%,106px)]"
      >
        <Iron color={ironColor} />
      </span>
    </div>
  );
}
