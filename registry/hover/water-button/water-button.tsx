"use client";

import * as React from "react";

type WaterOwnProps = {
  /** The water where it is deep. Any CSS colour. */
  deepColor?: string;
  /** The water where the light comes through it. Any CSS colour. */
  lightColor?: string;
  /** How far out the water will follow the cursor before it lets go, in px. */
  reach?: number;
};
type WaterButtonProps =
  | (WaterOwnProps & { as?: "button" } & React.ComponentPropsWithoutRef<"button">)
  | (WaterOwnProps & { as: "a" } & React.ComponentPropsWithoutRef<"a">);

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";
/**
 * How long a finger has to stay before the water answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** A tap holds it this long, and so does keyboard focus. Then it settles. */
const PLAY_MS = 700;

/** Room round the button for water that leaves its outline, in px. */
const ROOM = 36;
/** The skin is worked out on a grid this fine, in px, sixty times a second. */
const CELL = 4;
const STEP_S = 1 / 60;
/** How fast a wave crosses it. Above 0.5 the sum below would blow up. */
const SPEED = 0.22;
/** The part of the water that follows the cursor. */
const HAND = 15;

const VERTEX = "attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }";
const FRAGMENT = `
precision highp float;
uniform vec2 size, grid, middle, half_;
uniform float ratio;
uniform vec3 hand, dropA, dropB, deep, light;
uniform sampler2D waves;

float level(vec2 cell) {
  return clamp(texture2D(waves, cell / grid).r, -10.0, 10.0);
}
// A smooth surface through the grid. Straight lines between the heights would show as squares.
float wave(vec2 p) {
  vec2 at = p / ${CELL.toFixed(1)} - 0.5;
  vec2 base = floor(at);
  vec2 f = at - base;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w3 = f * f * f / 6.0;
  vec2 g0 = w0 + w1;
  vec2 g1 = 1.0 - g0;
  vec2 a = base - 0.5 + w1 / g0;
  vec2 b = base + 1.5 + w3 / g1;
  return g0.y * (g0.x * level(a) + g1.x * level(vec2(b.x, a.y)))
       + g1.y * (g0.x * level(vec2(a.x, b.y)) + g1.x * level(b));
}
// Two bodies of water that come close enough become one, with a neck between them.
float join(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
// How far outside the water a place is. Less than nothing is inside it.
float body(vec2 p) {
  vec2 q = abs(p - middle) - half_ + half_.y;
  // No water has a ruled edge. This one is out of true by a px or two.
  float uneven = 1.3 * sin(p.x * 0.033 + 0.6) + 1.0 * sin(p.x * 0.061 - p.y * 0.05 + 2.0);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - half_.y + uneven;
}
float edge(vec2 p) {
  float d = body(p);
  d = join(d, length(p - hand.xy) - hand.z, 22.0);
  d = join(d, length(p - dropA.xy) - dropA.z, 11.0);
  d = join(d, length(p - dropB.xy) - dropB.z, 11.0);
  return d;
}
// How high it stands. A drop is as round as it is wide, so a small one curves more.
float top(vec2 p) {
  float w = wave(p);
  float a = length(p - dropA.xy) - dropA.z;
  float b = length(p - dropB.xy) - dropB.z;
  float c = length(p - hand.xy) - hand.z;
  float small = c < min(a, b) ? hand.z : (a < b ? dropA.z : dropB.z);
  float wide = mix(half_.y * 0.92, max(small, 1.0), smoothstep(-6.0, 12.0, body(p)));
  float t = clamp((w * 0.9 - edge(p)) / wide, 0.0, 1.0);
  return min(wide, 26.0) * sqrt(1.0 - (1.0 - t) * (1.0 - t)) + w * 1.5;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x / ratio, size.y - gl_FragCoord.y / ratio);
  float d = edge(p) - wave(p) * 0.9;

  // Under it: a shadow, and in the shadow the light that the water has gathered.
  float under = edge(p - vec2(2.0, 7.0));
  float shadow = smoothstep(9.0, -9.0, under) * 0.2;
  float gathered = smoothstep(3.0, -13.0, edge(p - vec2(3.0, 6.0))) * 0.5;
  vec4 ground = vec4(mix(deep * 0.3, light, gathered) * shadow, shadow);
  float cover = smoothstep(0.6, -0.6, d);
  if (cover <= 0.0) { gl_FragColor = ground; return; }

  vec2 e = vec2(1.2, 0.0);
  vec3 n = normalize(vec3(top(p - e) - top(p + e), top(p - e.yx) - top(p + e.yx), 2.4));

  // Light comes in at the top left, is bent by the water, and lands on the far side.
  float far = dot(n.xy, vec2(0.42, 0.91));
  vec3 colour = mix(deep, light, smoothstep(-0.02, 0.8, far) * 0.95);
  colour *= 1.0 - smoothstep(0.1, 1.0, -far) * 0.34;
  // Shallow at the sides, so a little more of the light shows all the way round.
  colour = mix(colour, light, pow(1.0 - n.z, 2.0) * 0.4);

  // A crest gathers light under it, and a hollow spreads it.
  float bend = wave(p + e.xy * 5.0) + wave(p - e.xy * 5.0) + wave(p + e.yx * 5.0) + wave(p - e.yx * 5.0) - 4.0 * wave(p);
  colour = mix(colour, light, smoothstep(0.0, 2.2, -bend) * 0.5);
  colour *= 1.0 - smoothstep(0.0, 3.0, bend) * 0.2;

  // The window it is standing in front of.
  vec3 sky = normalize(vec3(-0.40, -0.66, 0.64));
  float shine = pow(max(dot(n, sky), 0.0), 38.0);
  colour += smoothstep(0.25, 0.75, shine) * 0.92;
  colour += pow(max(dot(n, normalize(vec3(0.45, 0.78, 0.44))), 0.0), 26.0) * 0.45;

  // Light that has been through the water and gathers in a line along the far side.
  float line = edge(p + vec2(3.0, 7.0) + 2.0 * vec2(sin(p.x * 0.07), cos(p.x * 0.05)));
  colour = mix(colour, vec3(1.0), smoothstep(3.2, 0.0, abs(line + 5.0)) * smoothstep(0.1, 0.5, far) * 0.55);

  vec4 water = vec4(min(colour, 1.0), 1.0) * 0.96;
  gl_FragColor = mix(ground, water + ground * 0.04, cover);
}`;

type Painter = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  at: Record<string, WebGLUniformLocation | null>;
};
/**
 * One painter for every one of these on the page, because a browser only gives out so many. Each
 * button keeps its own picture and borrows this to draw it. Null when there is no WebGL.
 */
let painter: Painter | null | undefined;

function getPainter() {
  if (painter !== undefined && !painter?.gl.isContextLost()) return painter;
  painter = null;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return painter;
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return painter;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return painter;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const at: Painter["at"] = {};
  for (const name of ["size", "grid", "middle", "half_", "ratio", "hand", "dropA", "dropB", "deep", "light"])
    at[name] = gl.getUniformLocation(program, name);
  painter = { gl, canvas, at };
  return painter;
}

type Place = { x: number; y: number };
/** A round piece of water on a spring: where it is, how fast it goes and how big it is. */
type Blob = Place & { vx: number; vy: number; r: number };
type Look = { deep: string; light: string; reach: number };

/** One button's water. It runs only while something disturbs it. */
function pour(root: HTMLElement, view: HTMLCanvasElement, label: HTMLElement, look: () => Look) {
  const picture = view.getContext("2d");
  let width = 0;
  let height = 0;
  let columns = 0;
  let rows = 0;
  let level = new Float32Array(0);
  let before = new Float32Array(0);
  let colours: { from: string; deep: number[]; light: number[] } | undefined;
  let hand: Blob = { x: 0, y: 0, vx: 0, vy: 0, r: 0 };
  /** The two loose drops, and where each of them lies when nothing is going on. */
  let drops: (Blob & { home: Place; full: number })[] = [];

  let pointer: Place | null = null;
  let held = false;
  let then = 0;
  let owed = 0;
  let frame = 0;
  /** Frames in a row in which nothing moved, under a pointer that is not moving either. */
  let quiet = 0;

  /** Everything here is in the canvas's own px, which start `ROOM` before the button does. */
  const box = () => ({ left: ROOM, top: ROOM, right: ROOM + width, bottom: ROOM + height });
  const middle = () => ({ x: ROOM + width / 2, y: ROOM + height / 2 });

  /** The nearest place inside the button, far enough in that the hand does not show. */
  const inside = (at: Place) => {
    const { left, top, right, bottom } = box();
    const deep = height / 2;
    return {
      x: Math.min(right - deep, Math.max(left + deep, at.x)),
      y: Math.min(bottom - deep, Math.max(top + deep, at.y)),
    };
  };
  /** How far outside the outline a place is. Less than nothing is inside. */
  const outside = (at: Place) => {
    const spine = inside(at);
    return Math.hypot(at.x - spine.x, at.y - spine.y) - height / 2;
  };

  const numbers = (colour: string) => {
    const dot = document.createElement("canvas").getContext("2d");
    if (!dot) return [0, 0, 0];
    dot.fillStyle = colour;
    dot.fillRect(0, 0, 1, 1);
    return Array.from(dot.getImageData(0, 0, 1, 1).data.slice(0, 3), (part) => part / 255);
  };

  /** Pushes the skin down round a place, and up in a ring about it. */
  const press = (at: Place, wide: number, amount: number) => {
    const across = at.x / CELL;
    const down = at.y / CELL;
    const reach = wide / CELL;
    const far = Math.ceil(reach * 2.4);
    for (let r = Math.max(0, Math.floor(down) - far); r <= Math.min(rows - 1, down + far); r++)
      for (let c = Math.max(0, Math.floor(across) - far); c <= Math.min(columns - 1, across + far); c++) {
        const away = ((c - across) ** 2 + (r - down) ** 2) / (reach * reach);
        level[r * columns + c] -= amount * Math.exp(-away) * (1 - away);
      }
  };

  const pull = (blob: Blob, to: Place, force: number, drag: number) => {
    blob.vx += (force * (to.x - blob.x) - drag * blob.vx) * STEP_S;
    blob.vy += (force * (to.y - blob.y) - drag * blob.vy) * STEP_S;
    blob.x += blob.vx * STEP_S;
    blob.y += blob.vy * STEP_S;
  };

  const step = () => {
    const keep = held ? 0.975 : 0.965;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < columns; c++) {
        const i = r * columns + c;
        const here = level[i];
        const around =
          level[c > 0 ? i - 1 : i] +
          level[c < columns - 1 ? i + 1 : i] +
          level[r > 0 ? i - columns : i] +
          level[r < rows - 1 ? i + columns : i];
        // The last part is the skin pulling itself flat.
        before[i] = (here + (here - before[i]) * keep + SPEED * (around - 4 * here)) * 0.982;
      }
    [level, before] = [before, level];

    if (pointer) pull(hand, pointer, 420, 26);
    else pull(hand, inside(hand), 300, 15);
    hand.r += ((pointer ? HAND : 0) - hand.r) * (pointer ? 0.16 : 0.07);
    for (const drop of drops) {
      // Drawn in to join the rest, and let out again. It shrinks as it joins, so it is not missed.
      pull(drop, held ? inside(drop.home) : drop.home, held ? 130 : 95, held ? 17 : 13);
      drop.r += (drop.full * (held ? 0.7 : 1) - drop.r) * 0.12;
    }
  };

  const paint = () => {
    const tools = getPainter();
    if (!tools || !picture || !width || !height) return;
    const { gl, at } = tools;
    const now = look();
    const from = `${now.deep} ${now.light}`;
    if (colours?.from !== from) colours = { from, deep: numbers(now.deep), light: numbers(now.light) };

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const wide = width + ROOM * 2;
    const tall = height + ROOM * 2;
    const w = Math.round(wide * ratio);
    const h = Math.round(tall * ratio);
    if (tools.canvas.width < w || tools.canvas.height < h) {
      tools.canvas.width = Math.max(tools.canvas.width, w);
      tools.canvas.height = Math.max(tools.canvas.height, h);
    }
    gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, columns, rows, 0, gl.RED, gl.FLOAT, level);
    gl.uniform2f(at.size, wide, tall);
    gl.uniform2f(at.grid, columns, rows);
    gl.uniform2f(at.middle, middle().x, middle().y);
    gl.uniform2f(at.half_, width / 2, height / 2);
    gl.uniform1f(at.ratio, ratio);
    gl.uniform3f(at.hand, hand.x, hand.y, hand.r);
    gl.uniform3f(at.dropA, drops[0].x, drops[0].y, drops[0].r);
    gl.uniform3f(at.dropB, drops[1].x, drops[1].y, drops[1].r);
    gl.uniform3fv(at.deep, colours.deep);
    gl.uniform3fv(at.light, colours.light);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (view.width !== w || view.height !== h) {
      view.width = w;
      view.height = h;
    }
    picture.clearRect(0, 0, w, h);
    picture.drawImage(tools.canvas, 0, tools.canvas.height - h, w, h, 0, 0, w, h);
    root.setAttribute("data-hui-wet", "");
  };

  /** The label is seen through the water, so it leans a little with the slope over it. */
  const lean = () => {
    const i = Math.floor(rows / 2) * columns + Math.floor(columns / 2);
    const about = Math.floor(columns / 8);
    const tilt = (a: number, b: number) => Math.max(-2.5, Math.min(2.5, (a - b) * 0.8));
    const x = tilt(level[i - about], level[i + about]);
    const y = tilt(level[i - 3 * columns], level[i + 3 * columns]);
    label.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  };

  const still = () =>
    !held &&
    hand.r < 0.05 &&
    drops.every(
      (drop) => Math.hypot(drop.x - drop.home.x, drop.y - drop.home.y) + Math.hypot(drop.vx, drop.vy) / 30 < 0.15,
    ) &&
    level.every((here) => Math.abs(here) < 0.07);

  /** Everything has stopped, wherever it is. */
  const calm = () =>
    [hand, ...drops].every((blob) => Math.hypot(blob.vx, blob.vy) < 1.5) &&
    level.every((here) => Math.abs(here) < 0.07);

  const rest = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    level.fill(0);
    before.fill(0);
    hand = { ...middle(), vx: 0, vy: 0, r: 0 };
    for (const drop of drops) Object.assign(drop, drop.home, { vx: 0, vy: 0, r: drop.full });
    label.style.removeProperty("transform");
    if (drops.length) paint();
  };

  const tick = (now: number) => {
    // After a slow frame it carries on from there, and does not rush to catch up.
    owed = Math.min(owed + (now - then) / 1000, STEP_S * 4);
    then = now;
    for (; owed >= STEP_S; owed -= STEP_S) step();
    if (still()) return rest();
    lean();
    paint();
    // Held, but by a pointer that stays where it is: the picture is right, so it can stay up.
    quiet = held && calm() ? quiet + 1 : 0;
    if (quiet > 20) {
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    quiet = 0;
    // With no WebGL there is a still gradient, and nothing to run.
    if (frame || !drops.length || !getPainter() || window.matchMedia(REDUCED).matches) return;
    then = performance.now();
    owed = 0;
    frame = requestAnimationFrame(tick);
  };

  const local = (event: PointerEvent): Place => {
    const at = root.getBoundingClientRect();
    // The button may be scaled by a press, and its own px are what is wanted.
    const zoom = at.width / root.offsetWidth || 1;
    return { x: (event.clientX - at.left) / zoom + ROOM, y: (event.clientY - at.top) / zoom + ROOM };
  };

  return {
    hold(on: boolean) {
      held = on;
      wake();
    },
    /** Follows a pointer. Says false when it has gone too far, and the water has let go. */
    follow(event: PointerEvent) {
      const next = local(event);
      if (outside(next) > look().reach) {
        this.drop();
        return false;
      }
      if (!pointer) {
        // It starts from inside, so the water goes out to meet what is coming.
        const start = inside(next);
        if (hand.r < 1) Object.assign(hand, start, { vx: 0, vy: 0 });
      } else {
        const far = Math.hypot(next.x - pointer.x, next.y - pointer.y);
        const parts = Math.min(6, Math.ceil(far / 9));
        for (let i = 1; i <= parts; i++)
          press(
            { x: pointer.x + ((next.x - pointer.x) * i) / parts, y: pointer.y + ((next.y - pointer.y) * i) / parts },
            13,
            Math.min(0.9, 0.12 + far * 0.03),
          );
      }
      pointer = next;
      wake();
      return true;
    },
    /** Lets go of the pointer. What was drawn out snaps back, and the skin shakes. */
    drop() {
      if (!pointer) return;
      const out = outside(hand);
      if (out > -HAND) press(inside(hand), height * 0.42, Math.min(4.5, 2 + (out + HAND) * 0.1));
      pointer = null;
      wake();
    },
    /** A tap on the skin. With nowhere given, in the middle. */
    tap(event: PointerEvent | null, amount: number) {
      press(event ? local(event) : middle(), 22, amount);
      wake();
    },
    measure() {
      width = root.offsetWidth;
      height = root.offsetHeight;
      columns = Math.ceil((width + ROOM * 2) / CELL);
      rows = Math.ceil((height + ROOM * 2) / CELL);
      level = new Float32Array(columns * rows);
      before = new Float32Array(columns * rows);
      const { right, top, left, bottom } = box();
      const make = (home: Place, full: number) => ({ ...home, home, full, r: full, vx: 0, vy: 0 });
      drops = [
        make({ x: right - height * 0.02, y: top - height * 0.02 }, Math.min(9, height * 0.1)),
        make({ x: left + height * 0.16, y: bottom + height * 0.07 }, Math.min(5.5, height * 0.065)),
      ];
      rest();
    },
    rest,
  };
}

/**
 * Technique (G5, G8, G12).
 *
 * The button is a drop of water, and its outline is the edge of that water. It is made of a few
 * shapes that melt together when they are close: the button's own, two loose drops beside it, and
 * one that follows the cursor. So the edge goes out to meet the cursor, hangs on to it for `reach`
 * px, and lets go with a shake. While it is held, the loose drops are drawn in and join it.
 *
 * Over all of it lies a skin: a grid of heights, each pulled towards its neighbours, which is all
 * a wave is. It moves the edge as well as the light. A shader draws the result.
 *
 * The label is your own text on top. It stays where it is, and leans by a px or two.
 *
 * At rest there is one still picture and nothing runs. Until the picture is there, and where there
 * is no WebGL, a plain gradient stands in. The water comes up to 36px outside the button's box, so
 * do not clip it. It is always as round as the button is tall.
 *
 * On touch a press does it, and it follows the finger. G9: focus taps the skin in the middle,
 * once. G10: under reduced motion the water stays still and lightens.
 */
export function WaterButton({
  deepColor = "#0a69dc",
  lightColor = "#a4f1ff",
  reach = 20,
  as = "button",
  className,
  children,
  ...rest
}: WaterButtonProps) {
  // Both members of the union accept what is spread here; the caller's type is checked above.
  const Tag = as as "button";
  const props = rest as React.ComponentPropsWithoutRef<"button">;
  const root = React.useRef<HTMLButtonElement>(null);
  const view = React.useRef<HTMLCanvasElement>(null);
  const label = React.useRef<HTMLSpanElement>(null);
  const water = React.useRef<ReturnType<typeof pour> | null>(null);
  const look = React.useRef<Look>({ deep: deepColor, light: lightColor, reach });

  React.useEffect(() => {
    look.current = { deep: deepColor, light: lightColor, reach };
    water.current?.rest();
  }, [deepColor, lightColor, reach]);

  React.useEffect(() => {
    const el = root.current;
    if (!el || !view.current || !label.current) return;
    const pool = pour(el, view.current, label.current, () => look.current);
    water.current = pool;
    const fine = window.matchMedia(FINE_POINTER);
    const reduced = window.matchMedia(REDUCED);
    /** Held apart, so that one ending never stops another. */
    const by = { cursor: false, keys: false, finger: false };
    let step: number | undefined;
    let playedAt = 0;
    let finger: PointerEvent | null = null;
    /** The cursor's last move. */
    let last: PointerEvent | null = null;

    const sync = () => {
      const on = by.cursor || by.keys || by.finger;
      el.toggleAttribute("data-hui-on", on);
      if (!reduced.matches) pool.hold(on);
    };
    /** Follows the cursor past the edge of the button, for as long as the water does. */
    const stray = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      last = event;
      if (!reduced.matches && pool.follow(event)) return;
      by.cursor = false;
      window.removeEventListener("pointermove", stray);
      window.removeEventListener("scroll", moved, true);
      sync();
    };
    /** A scroll takes the button away from under a cursor that stays where it is. */
    const moved = () => last && stray(last);
    const enter = (event: PointerEvent) => {
      // G7: a finger does not hover. It has its own path, on any device.
      if (event.pointerType === "touch" || !fine.matches || by.cursor) return;
      by.cursor = true;
      sync();
      if (reduced.matches) return;
      last = event;
      pool.follow(event);
      window.addEventListener("pointermove", stray);
      // In the capture phase, to hear of a scroll in anything that the button is in.
      window.addEventListener("scroll", moved, { capture: true, passive: true });
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !reduced.matches) return;
      by.cursor = false;
      sync();
    };
    /** Out of the window there are no more moves to say how far it has gone. */
    const gone = () => {
      if (!by.cursor) return;
      by.cursor = false;
      window.removeEventListener("pointermove", stray);
      window.removeEventListener("scroll", moved, true);
      pool.drop();
      sync();
    };
    const play = () => {
      if (!finger) return;
      playedAt = performance.now();
      by.finger = true;
      sync();
      if (reduced.matches) return;
      pool.follow(finger);
      pool.tap(finger, 5);
    };
    const down = (event: PointerEvent) => {
      by.keys = false;
      sync();
      if (event.pointerType !== "touch") {
        if (!reduced.matches) pool.tap(event, 5);
        return;
      }
      if (!event.isPrimary) return;
      window.clearTimeout(step);
      finger = event;
      playedAt = 0;
      step = window.setTimeout(play, PRESS_WAIT_MS);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary || !finger) return;
      finger = event;
      if (by.finger && !reduced.matches) pool.follow(event);
    };
    const letGo = (after: number) => {
      window.clearTimeout(step);
      step = window.setTimeout(() => {
        by.finger = by.keys = false;
        pool.drop();
        sync();
      }, after);
    };
    const end = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary || !finger) return;
      const cancelled = event.type === "pointercancel";
      // A tap can be over before the wait is. It still plays. A scroll was never a tap.
      if (!playedAt && !cancelled) play();
      finger = null;
      letGo(cancelled ? 0 : Math.max(0, PLAY_MS - (performance.now() - playedAt)));
    };
    const focus = () => {
      // G9: a mouse click focuses too, which is not this.
      if (!el.matches(":focus-visible")) return;
      by.keys = true;
      sync();
      if (!reduced.matches) pool.tap(null, 6);
      letGo(PLAY_MS);
    };
    const blur = () => {
      by.keys = false;
      sync();
    };
    const calm = () => {
      gone();
      pool.rest();
    };

    // The still picture is drawn when it is about to be seen, and again if the button changes.
    let near = false;
    const sized = new ResizeObserver(() => near && pool.measure());
    const coming = new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1].isIntersecting) return;
        near = true;
        coming.disconnect();
        pool.measure();
      },
      { rootMargin: "200px" },
    );
    coming.observe(el);
    sized.observe(el);

    const page = document.documentElement;
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("focus", focus);
    el.addEventListener("blur", blur);
    page.addEventListener("pointerleave", gone);
    reduced.addEventListener("change", calm);
    return () => {
      window.clearTimeout(step);
      coming.disconnect();
      sized.disconnect();
      gone();
      pool.hold(false);
      pool.rest();
      water.current = null;
      el.removeAttribute("data-hui-on");
      el.removeAttribute("data-hui-wet");
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      el.removeEventListener("focus", focus);
      el.removeEventListener("blur", blur);
      page.removeEventListener("pointerleave", gone);
      reduced.removeEventListener("change", calm);
    };
  }, []);

  return (
    <Tag
      {...props}
      ref={root}
      className={[
        "group/water relative isolate inline-flex select-none items-center justify-center rounded-full",
        // A finger drawn sideways moves the water. One drawn up or down still scrolls the page.
        "[touch-action:pan-y_pinch-zoom] [-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-2 focus-visible:outline-offset-4",
        // G11: on its own clock.
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] group-data-[hui-wet]/water:opacity-0"
        style={{ background: `linear-gradient(${deepColor} 45%, ${lightColor})` }}
      />
      <canvas
        ref={view}
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 max-w-none"
        style={{
          left: -ROOM,
          top: -ROOM,
          width: `calc(100% + ${ROOM * 2}px)`,
          height: `calc(100% + ${ROOM * 2}px)`,
        }}
      />
      {/* Only for reduced motion: a little more light in the water. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-white opacity-0 motion-reduce:[transition:opacity_200ms_ease] motion-reduce:group-data-[hui-on]/water:opacity-15"
      />
      <span ref={label} className="block">
        {children}
      </span>
    </Tag>
  );
}
