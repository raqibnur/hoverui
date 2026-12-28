"use client";

import * as React from "react";

type CrumpledPaperProps = Omit<React.ComponentPropsWithoutRef<"a">, "color"> & {
  /**
   * The element to render. Pass `a` when the sheet is a link, so its own focus opens it. As a
   * `div`, put a link or a button on it, or pass `tabIndex={0}`, or a keyboard cannot open it.
   */
  as?: "div" | "a";
  /** The colour of the paper. Any CSS colour. */
  paper?: string;
  /** Classes for what is on the sheet: its padding and its type. */
  sheetClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";
/** On touch: how long the ball is left alone before it opens. */
const SEEN_WAIT_MS = 700;

/** Space round the sheet, in px, for corners that stick out as it opens. */
const ROOM = 14;
/** About how many squares the sheet is folded in. */
const SQUARES = 850;
/** How fast it opens and shuts, per second, and how much faster it opens under the cursor. */
const OPENING = 4.2;
const UNDER_HAND = 7;
const SHUTTING = 8;
/** What is left of the creases once it is flat. Paper does not forget. */
const MEMORY = 0.07;

const VERTEX = `#version 300 es
in vec2 flat_;
in vec3 ball;
in vec3 crease;
in float shut;
uniform vec2 size;
uniform float room;
out vec3 at;
out vec2 on;
out float inBall;
void main() {
  // It opens out to its full size first, still creased, and the creases go last.
  inBall = pow(shut, 1.7);
  float creased = pow(shut, 0.75);
  at = mix(vec3(flat_, 0.0), ball, inBall);
  at.xy += crease.xy * creased;
  at.z += crease.z * max(creased, ${MEMORY});
  on = flat_ / size;
  vec2 clip = (at.xy + room) / (size + room * 2.0) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, -at.z / 400.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 at;
in vec2 on;
in float inBall;
uniform sampler2D print_;
uniform vec3 paper;
uniform float reach;
out vec4 colour;
const vec3 LIGHT = normalize(vec3(-0.55, -0.75, 1.0));
void main() {
  // Each facet has one side to the light, because that is how paper creases.
  vec3 side = normalize(cross(dFdx(at), dFdy(at)));
  if (side.z < 0.0) side = -side;
  float lit = 1.0 + (dot(side, LIGHT) - LIGHT.z) * mix(0.5, 0.36, inBall);
  // Deeper in the ball, and on the far side from the light, there is less of it.
  float deep = clamp((at.z + reach * 0.4) / (reach * 1.3), 0.0, 1.0);
  lit *= mix(1.0, 0.78 + 0.26 * deep, inBall);
  // The print shows through a little on the back.
  vec3 face = gl_FrontFacing ? texture(print_, on).rgb : mix(paper, texture(print_, on).rgb, 0.16);
  colour = vec4(face * clamp(lit, 0.45, 1.04), 1.0);
}`;

type Painter = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  at: Record<string, WebGLUniformLocation | null>;
};
/**
 * One painter for every sheet on the page, because a browser only gives out so many. Each sheet
 * keeps its own picture and borrows this to draw it. Null when there is no WebGL.
 */
let painter: Painter | null | undefined;

function getPainter() {
  if (painter !== undefined && !painter?.gl.isContextLost()) return painter;
  painter = null;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: true, depth: true });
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
  ["flat_", "ball", "crease", "shut"].forEach((name, index) => gl.bindAttribLocation(program, index, name));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return painter;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const at: Painter["at"] = {};
  for (const name of ["size", "room", "paper", "reach"]) at[name] = gl.getUniformLocation(program, name);
  painter = { gl, canvas, at };
  return painter;
}

/** The same creases every time, on every visit. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Folds a sheet of this size, in px, into a ball. */
function fold(width: number, height: number) {
  const roll = dice(11);
  const spread = () => roll() * 2 - 1;
  const cell = Math.sqrt((width * height) / SQUARES);
  const columns = Math.max(6, Math.round(width / cell));
  const rows = Math.max(6, Math.round(height / cell));
  const reach = Math.min(width, height) * 0.31;

  // Real folds: the part of the sheet beyond a plane is turned back over it. Enough of them, from
  // every side, and all of the paper is within reach of the middle.
  const planes = Array.from({ length: 46 }, (_, index) => {
    // The first ones turn the edges in behind, so that what is printed is on the outside.
    const n = [spread(), spread() * 0.9, index < 14 ? 0.12 + roll() * 0.6 : spread() * 1.1];
    const long = Math.hypot(...n) || 1;
    return { n: n.map((part) => part / long), off: reach * (0.72 + roll() * 0.3) };
  });
  const flat: number[][] = [];
  const ball: number[][] = [];
  const crease: number[][] = [];
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c <= columns; c++) {
      const x = ((c + (c > 0 && c < columns ? spread() * 0.36 : 0)) / columns) * width;
      const y = ((r + (r > 0 && r < rows ? spread() * 0.36 : 0)) / rows) * height;
      const p = [x - width / 2, y - height / 2, 0];
      for (const { n, off } of planes) {
        const over = p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - off;
        if (over > 0) for (let axis = 0; axis < 3; axis++) p[axis] -= 2 * over * n[axis];
      }
      // Pushed out from the middle, so it is a ball and not a wad.
      const far = Math.hypot(...p) || 1;
      const out = (reach * Math.min(1.08, (far / reach) ** 0.8)) / far;
      // The part that was never turned over is the front of the ball.
      const front = p[2] > -reach * 0.12 ? Math.sqrt(Math.max(0, 1 - Math.min(1, (far * out) / reach) ** 2)) : 0;
      flat.push([x, y]);
      ball.push([
        width / 2 + p[0] * out + spread() * cell * 0.3,
        height / 2 + p[1] * out * 1.06 + spread() * cell * 0.3,
        p[2] * out + front * reach * 0.85 + spread() * cell * 0.75,
      ]);
      // Large soft folds across the sheet, and small sharp ones on them.
      const wave = Math.sin(x / 31 + y / 23) + Math.sin(y / 17 - x / 41 + 2);
      const swell = Math.sin(x / 19 - y / 27 + 4) + Math.sin(x / 37 + y / 15);
      crease.push([
        (spread() * 0.14 + wave * 0.22) * cell,
        (spread() * 0.14 + swell * 0.22) * cell,
        (spread() * 0.55 + wave * 0.55) * cell,
      ]);
    }

  const corners: number[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++) {
      const a = r * (columns + 1) + c;
      const b = a + columns + 1;
      if (roll() < 0.5) corners.push(a, b, a + 1, a + 1, b, b + 1);
      else corners.push(a, b, b + 1, a, b + 1, a + 1);
    }
  const pick = (from: number[][]) => new Float32Array(corners.flatMap((corner) => from[corner]));
  return {
    reach,
    flat,
    corners,
    /** No two parts of the paper give way at quite the same rate. */
    pace: flat.map(() => 0.82 + roll() * 0.36),
    still: [pick(flat), pick(ball), pick(crease)],
  };
}

/** Prints the text, the SVGs and the pictures of an element on a canvas, where they stand in it. */
async function print(sheet: HTMLElement, width: number, height: number, ratio: number, paper: string) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ink = canvas.getContext("2d");
  if (!ink) return null;
  ink.scale(ratio, ratio);
  ink.fillStyle = paper;
  ink.fillRect(0, 0, width, height);

  const frame = sheet.getBoundingClientRect();
  // The page may be drawn at another size than it is laid out, inside something scaled.
  const by = frame.width ? width / frame.width : 1;
  const place = (rect: DOMRect) => ({
    x: (rect.left - frame.left) * by,
    y: (rect.top - frame.top) * by,
    w: rect.width * by,
    h: rect.height * by,
  });

  const walk = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    const parent = node.parentElement;
    if (!parent || parent.closest("svg")) continue;
    const style = getComputedStyle(parent);
    // Words that are only there to be read out are not printed.
    if (style.visibility === "hidden" || (parent.offsetWidth < 2 && parent.offsetHeight < 2)) continue;
    ink.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ink.fillStyle = style.color;
    if ("letterSpacing" in ink) ink.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    const put = (from: number, text: string) => {
      const { x, y } = place(range.getBoundingClientRect());
      let said = text;
      if (style.textTransform === "uppercase") said = text.toUpperCase();
      else if (style.textTransform === "lowercase") said = text.toLowerCase();
      else if (style.textTransform === "capitalize" && !/\S/.test(node.data[from - 1] ?? " "))
        said = text.charAt(0).toUpperCase() + text.slice(1);
      ink.fillText(said, x, y + ink.measureText(said).fontBoundingBoxAscent);
    };
    for (const word of node.data.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      if (range.getClientRects().length < 2) {
        put(word.index, word[0]);
        continue;
      }
      // It runs over the end of a line, at a hyphen or in a script without spaces.
      let from = word.index;
      for (const letter of word[0]) {
        range.setStart(node, from);
        range.setEnd(node, from + letter.length);
        put(from, letter);
        from += letter.length;
      }
    }
  }

  for (const art of sheet.querySelectorAll<SVGSVGElement | HTMLImageElement>("svg, img")) {
    const { x, y, w, h } = place(art.getBoundingClientRect());
    if (!w || !h) continue;
    let picture = art as HTMLImageElement;
    if (art instanceof SVGSVGElement) {
      const copy = art.cloneNode(true) as SVGSVGElement;
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      copy.setAttribute("width", String(w));
      copy.setAttribute("height", String(h));
      copy.style.color = getComputedStyle(art).color;
      picture = new Image();
      picture.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
    }
    try {
      await picture.decode();
      // Throws for one from another site that does not allow it. WebGL would refuse the whole sheet.
      // A new canvas each time, because one that has thrown always will.
      const probe = document.createElement("canvas").getContext("2d");
      probe?.drawImage(picture, 0, 0, 1, 1);
      probe?.getImageData(0, 0, 1, 1);
      ink.drawImage(picture, x, y, w, h);
    } catch {
      // A picture that does not load, or may not be used, is left off the paper.
    }
  }
  return canvas;
}

type Place = { x: number; y: number };

/** For a value that never changes: nothing to subscribe to. */
const still = () => () => {};

/** One sheet of paper. It runs only while some of it is still on its way. */
function crumple(root: HTMLElement, view: HTMLCanvasElement, sheet: HTMLElement) {
  const picture = view.getContext("2d");
  const calm = window.matchMedia(REDUCED);
  /** As the browser worked it out, because a canvas cannot read a `var()`. */
  const colour = () => getComputedStyle(sheet).backgroundColor;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let folded: ReturnType<typeof fold> | undefined;
  /** How far shut each place on the sheet is, from 0 to 1, and the same again for each corner. */
  let shut = new Float32Array(0);
  let spread = new Float32Array(0);
  let page: HTMLCanvasElement | null = null;
  /** What this sheet has put in the painter, and which painter that was. */
  let held: { by: Painter; buffers: WebGLBuffer[]; texture: WebGLTexture; paper: number[] } | undefined;
  let open = false;
  let hand: Place | null = null;
  let then = 0;
  let frame = 0;
  let turn = 0;
  let gone = false;

  const letGo = () => {
    if (!held) return;
    const { gl } = held.by;
    held.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
    gl.deleteTexture(held.texture);
    held = undefined;
  };

  /** Gives the painter this sheet's folds and print. */
  const load = (by: Painter) => {
    letGo();
    if (!folded || !page) return;
    const { gl } = by;
    const buffers = [...folded.still, spread].map((data, index) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, index < 3 ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW);
      return buffer;
    });
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const dot = document.createElement("canvas").getContext("2d");
    let paper = [1, 1, 1];
    if (dot) {
      dot.fillStyle = colour();
      dot.fillRect(0, 0, 1, 1);
      paper = Array.from(dot.getImageData(0, 0, 1, 1).data.slice(0, 3), (part) => part / 255);
    }
    held = { by, buffers, texture, paper };
  };

  const paint = () => {
    const by = getPainter();
    // The browser has taken WebGL away. The sheet itself is still there, flat.
    if (!by) root.removeAttribute("data-hui-drawn");
    if (!by || !picture || !folded || !page) return;
    if (held?.by !== by) load(by);
    if (!held) return;
    const { gl, at, canvas } = by;
    const w = Math.round((width + ROOM * 2) * ratio);
    const h = Math.round((height + ROOM * 2) * ratio);
    if (canvas.width < w || canvas.height < h) {
      canvas.width = Math.max(canvas.width, w);
      canvas.height = Math.max(canvas.height, h);
    }
    if (view.width !== w || view.height !== h) {
      view.width = w;
      view.height = h;
    }
    folded.corners.forEach((corner, index) => (spread[index] = shut[corner]));
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    held.buffers.forEach((buffer, index) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (index === 3) gl.bufferSubData(gl.ARRAY_BUFFER, 0, spread);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, [2, 3, 3, 1][index], gl.FLOAT, false, 0, 0);
    });
    gl.bindTexture(gl.TEXTURE_2D, held.texture);
    gl.uniform2f(at.size, width, height);
    gl.uniform1f(at.room, ROOM);
    gl.uniform1f(at.reach, folded.reach);
    gl.uniform3f(at.paper, held.paper[0], held.paper[1], held.paper[2]);
    gl.drawArrays(gl.TRIANGLES, 0, spread.length);
    picture.clearRect(0, 0, w, h);
    picture.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
    // From here on the drawing is the paper. Until then, and with no WebGL, the sheet itself is.
    root.setAttribute("data-hui-drawn", "");
  };

  const step = (now: number) => {
    const past = Math.min(0.034, (now - then) / 1000);
    then = now;
    frame = 0;
    if (!folded) return;
    const to = open ? 0 : 1;
    const near = Math.min(width, height) * 0.42;
    let moving = false;
    for (let i = 0; i < shut.length; i++) {
      let speed = open ? OPENING : SHUTTING;
      if (open && hand) {
        const [x, y] = folded.flat[i];
        speed += UNDER_HAND * Math.exp(-((x - hand.x) ** 2 + (y - hand.y) ** 2) / (near * near));
      }
      shut[i] += (to - shut[i]) * (1 - Math.exp(-speed * folded.pace[i] * past));
      if (Math.abs(to - shut[i]) < 0.002) shut[i] = to;
      else moving = true;
    }
    paint();
    if (moving) frame = requestAnimationFrame(step);
  };

  const run = () => {
    if (calm.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      shut.fill(open ? 0 : 1);
      paint();
    } else if (!frame) {
      then = performance.now();
      frame = requestAnimationFrame(step);
    }
  };

  /** Measures the sheet, folds it again if it has another size, and prints what is on it. */
  const lay = async () => {
    const mine = ++turn;
    const w = root.clientWidth;
    const h = root.clientHeight;
    if (!w || !h || !getPainter()) return;
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    const printed = await print(sheet, w, h, sharp, colour());
    // Something newer has started since, and will do it.
    if (gone || mine !== turn) return;
    if (!printed) return root.removeAttribute("data-hui-drawn");
    if (!folded || w !== width || h !== height) {
      folded = fold(w, h);
      shut = new Float32Array(folded.flat.length).fill(open ? 0 : 1);
      spread = new Float32Array(folded.corners.length);
    }
    [width, height, ratio, page] = [w, h, sharp, printed];
    letGo();
    if (!frame) paint();
  };

  return {
    lay,
    /** Open or shut, and where on the sheet the hand is, if there is one. */
    turn(to: boolean, by: Place | null) {
      hand = by;
      if (open === to) return;
      open = to;
      run();
    },
    end() {
      gone = true;
      cancelAnimationFrame(frame);
      letGo();
      root.removeAttribute("data-hui-drawn");
    },
  };
}

/**
 * Technique (G8, G10, G12).
 *
 * The sheet is laid out as normal HTML, and stays there to be read out, found and pressed. What is
 * seen is a drawing of it: its words are printed on a mesh, and the mesh is folded over plane
 * after plane until it is a ball. Every place on it knows how far shut it is. Opening takes them
 * all to flat, and those under the cursor first. It can turn round at any moment, because each
 * place only ever goes on from where it is.
 *
 * WebGL, because what moves is some two thousand facets, each with its own side to the light.
 * Nothing runs once it is open or shut.
 *
 * G8: with no cursor it opens once, soon after it comes into view, and stays open, because a flat
 * sheet is a finished one. One that can already be read when the page loads is left open: taking it
 * away only to bring it back would read as a fault. G10: under reduced motion it is open or shut with nothing in between,
 * and where there is no cursor it is always open.
 */
export function CrumpledPaper({
  as = "div",
  paper = "#fdfbf6",
  sheetClassName,
  className,
  children,
  ...props
}: CrumpledPaperProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);
  const view = React.useRef<HTMLCanvasElement>(null);
  const sheet = React.useRef<HTMLSpanElement>(null);
  const work = React.useRef<ReturnType<typeof crumple>>(undefined);
  /** Whether the sheet came with the page, flat, and has been seen that way. */
  const cameFlat = React.useRef(React.useSyncExternalStore(still, () => false, () => true));

  React.useEffect(() => {
    const el = root.current;
    if (!el || !view.current || !sheet.current) return;
    const sheetOfPaper = crumple(el, view.current, sheet.current);
    work.current = sheetOfPaper;
    // One that is new on the page has not been seen flat, and is not shown so while it is printed.
    if (!cameFlat.current && getPainter()) el.setAttribute("data-hui-drawn", "");
    const fine = window.matchMedia(FINE_POINTER);
    const calm = window.matchMedia(REDUCED);
    let hovering = false;
    let focused = false;
    let seen = false;
    let wait: number | undefined;
    let hand: Place | null = null;

    const decide = () =>
      sheetOfPaper.turn(hovering || focused || seen || (calm.matches && !fine.matches), hovering ? hand : null);
    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !fine.matches) return;
      const box = el.getBoundingClientRect();
      hand = { x: event.clientX - box.left, y: event.clientY - box.top };
      hovering = true;
      decide();
    };
    const away = () => {
      hovering = false;
      decide();
    };
    const focus = () => {
      focused = !!el.querySelector(":focus-visible") || el.matches(":focus-visible");
      decide();
    };
    const blur = () => {
      focused = false;
      decide();
    };

    /** Most of it, or for one taller than the screen, most of the screen. */
    const enough = (shown: number, of: number) => shown >= of * 0.7 || shown >= window.innerHeight * 0.6;
    const arrival = new IntersectionObserver(
      (entries) => {
        // A fast scroll can deliver several at once. Only the newest is true now.
        const entry = entries[entries.length - 1];
        if (!entry.isIntersecting || !enough(entry.intersectionRect.height, entry.boundingClientRect.height)) {
          window.clearTimeout(wait);
          wait = undefined;
          return;
        }
        wait ??= window.setTimeout(() => {
          seen = true;
          arrival.disconnect();
          decide();
        }, SEEN_WAIT_MS);
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7] },
    );
    // Asked again whenever the answer changes: a tablet can be given a mouse, and lose it.
    const watch = () => {
      window.clearTimeout(wait);
      wait = undefined;
      arrival.disconnect();
      if (fine.matches) seen = false;
      else {
        hovering = false;
        const { top, bottom, height } = el.getBoundingClientRect();
        if (cameFlat.current)
          seen ||= enough(Math.min(bottom, window.innerHeight) - Math.max(top, 0), height || Infinity);
        if (!seen) arrival.observe(el);
      }
      decide();
    };
    const swap = () => {
      cameFlat.current = false;
      watch();
    };
    // A finger on a computer that also has a mouse. A scroll never gets as far as this.
    const tap = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !fine.matches) return;
      seen = true;
      decide();
    };
    // Its colours can come from the page's theme.
    const themed = new MutationObserver(() => void sheetOfPaper.lay());
    themed.observe(document.documentElement, { attributeFilter: ["class", "style", "data-theme"] });
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const relay = () => void sheetOfPaper.lay();

    const sized = new ResizeObserver(() => void sheetOfPaper.lay());
    sized.observe(el);
    // Printed again once the page's own fonts are in.
    void document.fonts.ready.then(() => sheetOfPaper.lay());

    el.addEventListener("pointerenter", over);
    el.addEventListener("pointermove", over);
    el.addEventListener("pointerleave", away);
    el.addEventListener("pointerup", tap);
    el.addEventListener("focusin", focus);
    el.addEventListener("focusout", blur);
    fine.addEventListener("change", swap);
    calm.addEventListener("change", decide);
    dark.addEventListener("change", relay);
    watch();
    return () => {
      window.clearTimeout(wait);
      arrival.disconnect();
      sized.disconnect();
      themed.disconnect();
      el.removeEventListener("pointerenter", over);
      el.removeEventListener("pointermove", over);
      el.removeEventListener("pointerleave", away);
      el.removeEventListener("pointerup", tap);
      el.removeEventListener("focusin", focus);
      el.removeEventListener("focusout", blur);
      fine.removeEventListener("change", swap);
      calm.removeEventListener("change", decide);
      dark.removeEventListener("change", relay);
      sheetOfPaper.end();
      work.current = undefined;
    };
  }, []);

  React.useEffect(() => {
    void work.current?.lay();
  }, [paper, children, sheetClassName]);

  return (
    <Tag
      {...props}
      ref={root}
      className={[
        "group/paper relative block [-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the sheet is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <canvas
        ref={view}
        aria-hidden="true"
        className="pointer-events-none absolute max-w-none [filter:drop-shadow(3px_7px_7px_rgb(0_0_0/0.2))]"
        style={{ inset: -ROOM, width: `calc(100% + ${ROOM * 2}px)`, height: `calc(100% + ${ROOM * 2}px)` }}
      />
      <span
        ref={sheet}
        className={[
          // Something on it that has focus is shown for real, with its own ring.
          "relative block size-full group-data-[hui-drawn]/paper:opacity-0 has-[:focus-visible]:opacity-100!",
          sheetClassName,
        ]
          .filter(Boolean)
          .join(" ")}
        style={{ backgroundColor: paper }}
      >
        {children}
      </span>
    </Tag>
  );
}
