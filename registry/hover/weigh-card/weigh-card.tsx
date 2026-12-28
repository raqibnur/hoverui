"use client";

import * as React from "react";

type WeighCardProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /**
   * What is weighed. Each child is dropped by itself and adds its share, so give it a few
   * pictures, or one. They sit in a row in the middle of the pan: overlap them with margins.
   */
  children: React.ReactNode;
  /** What it all weighs, as a whole number of up to four figures. */
  weight: number;
  /** Shown after the figures. */
  unit?: string;
  /** What the button says before anything is weighed. */
  label: string;
  /** What the button says once it is. */
  price: string;
  /** Where the button goes. Without it the button is a `<button>`: use `onBuy`. */
  href?: string;
  /** Called when it is pressed. */
  onBuy?: React.MouseEventHandler<HTMLElement>;
  /** The scale and the button. White has to be readable on it. */
  color?: string;
};

/** How far above the pan things wait, and how far it goes down under them, in % of the scale. */
const LIFT = 13;
const DIP = 2;
/** Between one thing being let go and the next. */
const STAGGER_S = 0.09;
/** The fall, the pan's spring, and the spring that picks things up again. */
const GRAVITY = 620;
const PAN = { stiffness: 440, damping: 15 };
const PICK = { stiffness: 210, damping: 24 };
/** What is left of the speed after a thing meets the pan. */
const BOUNCE = 0.24;
/** A scale's display does not change on every frame. */
const REFRESH_MS = 45;
/** How much of the card should be on screen before it plays on touch. */
const IN_VIEW = 0.6;

const HOVER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

/** The seven bars of a figure, `a` to `g`, in a box of 26 by 46. */
const BARS = [
  "M2.6 0h20.8L18.6 5H7.4Z",
  "M26 2.4V20.4L23.8 21.8 21 19.2V7.2Z",
  "M26 43.6V25.6L23.8 24.2 21 26.8V38.8Z",
  "M2.6 46h20.8L18.6 41H7.4Z",
  "M0 43.6V25.6L2.2 24.2 5 26.8V38.8Z",
  "M0 2.4V20.4L2.2 21.8 5 19.2V7.2Z",
  "M5.2 20.5H20.8L23 23 20.8 25.5H5.2L3 23Z",
];
/** Which of them each figure lights. */
const LIT = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];

type Thing = { y: number; v: number; on: boolean; wait: number };

/**
 * Technique (G5, G12, G14).
 *
 * The pan is one spring, and the display reads how far down it is. So the figures run up as
 * things land, go past, and settle with the pan, and nothing has to keep the two in time. Each
 * thing falls by its own weight, bounces a little, and adds its share of the load when it lands.
 * Leaving picks them up from wherever they are. One loop draws it, on transforms, and stops
 * when everything is still.
 *
 * G8: with no hover it plays once, when the card is first on screen, and stays weighed.
 * G9: keyboard focus on the button weighs. G10: under reduced motion everything is on the pan
 * and weighed from the start, and only the button's words change, without moving.
 */
export function WeighCard({
  children,
  weight,
  unit = "g",
  label,
  price,
  href,
  onBuy,
  color = "#3a6ceb",
  className,
  ...props
}: WeighCardProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const plate = React.useRef<HTMLDivElement>(null);
  const display = React.useRef<SVGGElement>(null);
  /** Held apart, so one ending never cancels another. */
  const held = React.useRef({ hover: false, focus: false, seen: false });
  const move = React.useRef<(on: boolean) => void>(() => {});
  const [weighed, setWeighed] = React.useState(false);

  const things = React.Children.toArray(children);
  const count = things.length;
  const figures = String(Math.round(weight)).length;

  const settle = React.useCallback(() => {
    const { hover, focus, seen } = held.current;
    const on = hover || focus || seen;
    setWeighed(on);
    move.current(on);
  }, []);

  React.useEffect(() => {
    const card = root.current;
    const pan = plate.current;
    const screen = display.current;
    if (!card || !pan || !screen) return;
    const els = Array.from(pan.querySelectorAll<HTMLElement>("[data-hui-thing]"));
    const shades = Array.from(pan.querySelectorAll<HTMLElement>("[data-hui-shade]"));
    const bars = Array.from(screen.children, (el) => Array.from(el.children) as SVGPathElement[]);
    const reduced = window.matchMedia(REDUCED);

    const state: Thing[] = els.map(() => ({ y: -LIFT, v: 0, on: false, wait: 0 }));
    let dip = 0;
    let speed = 0;
    let on = false;
    let frame = 0;
    let last = 0;
    let read = 0;
    let shown = -1;

    const show = (value: number) => {
      if (value === shown) return;
      shown = value;
      const text = String(value).padStart(bars.length, " ");
      bars.forEach((figure, i) => {
        const lit = text[i] === " " ? "" : LIT[Number(text[i])];
        figure.forEach((bar, k) => {
          bar.style.opacity = lit?.includes("abcdefg"[k]) ? "1" : "0.07";
        });
      });
    };

    const draw = () => {
      pan.style.transform = `translate3d(0,${dip.toFixed(3)}cqw,0)`;
      state.forEach(({ y }, i) => {
        els[i].style.transform = `translate3d(0,${y.toFixed(3)}cqw,0)`;
        const near = 1 - Math.min(1, -y / LIFT);
        shades[i].style.opacity = (0.25 + 0.75 * near).toFixed(3);
        shades[i].style.transform = `scale(${(0.62 + 0.38 * near).toFixed(3)})`;
      });
    };

    const step = (time: number) => {
      // A tab that was away comes back with one long frame. Small steps keep the springs whole.
      const passed = Math.min(0.05, (time - last) / 1000);
      last = time;
      const steps = Math.max(1, Math.ceil(passed / 0.008));
      const dt = passed / steps;
      for (let n = 0; n < steps; n++) {
        for (const thing of state) {
          if (thing.wait > 0) {
            thing.wait -= dt;
            continue;
          }
          if (on) {
            if (thing.on && thing.v === 0) continue;
            thing.v += GRAVITY * dt;
            thing.y += thing.v * dt;
            if (thing.y < 0) continue;
            thing.y = 0;
            thing.on = true;
            thing.v = thing.v > 24 ? -thing.v * BOUNCE : 0;
          } else {
            thing.on = false;
            thing.v += (-PICK.stiffness * (thing.y + LIFT) - PICK.damping * thing.v) * dt;
            thing.y = Math.min(0, thing.y + thing.v * dt);
          }
        }
        const load = (DIP * state.filter((thing) => thing.on).length) / state.length;
        speed += (-PAN.stiffness * (dip - load) - PAN.damping * speed) * dt;
        dip += speed * dt;
      }
      const goal = on ? DIP : 0;
      const still =
        Math.abs(dip - goal) < 0.004 &&
        Math.abs(speed) < 0.05 &&
        state.every(({ y, v, wait }) => wait <= 0 && Math.abs(v) < 0.1 && Math.abs(y - (on ? 0 : -LIFT)) < 0.02);
      if (still) {
        dip = goal;
        speed = 0;
        for (const thing of state) thing.y = on ? 0 : -LIFT;
      }
      if (still || time - read > REFRESH_MS) {
        read = time;
        show(Math.min(10 ** bars.length - 1, Math.max(0, Math.round((weight * dip) / DIP))));
      }
      draw();
      frame = still ? 0 : requestAnimationFrame(step);
    };

    move.current = (next) => {
      if (reduced.matches || next === on) return;
      on = next;
      state.forEach((thing, i) => {
        thing.wait = on && thing.y < -LIFT * 0.9 ? i * STAGGER_S : 0;
      });
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    /** What the display and the pan show when nothing is moving. */
    const rest = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      speed = 0;
      on = reduced.matches || Object.values(held.current).some(Boolean);
      dip = on ? DIP : 0;
      for (const thing of state) Object.assign(thing, { y: on ? 0 : -LIFT, v: 0, on, wait: 0 });
      show(on ? Math.round(weight) : 0);
      draw();
    };
    rest();
    reduced.addEventListener("change", rest);

    let seen: IntersectionObserver | undefined;
    if (!window.matchMedia(HOVER).matches) {
      seen = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.intersectionRatio >= IN_VIEW)) return;
          seen?.disconnect();
          held.current.seen = true;
          settle();
        },
        { threshold: IN_VIEW },
      );
      seen.observe(card);
    }

    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", rest);
      seen?.disconnect();
      move.current = () => {};
    };
  }, [count, figures, weight, settle]);

  const hold = (key: "hover" | "focus", value: boolean) => {
    if (held.current[key] === value) return;
    held.current[key] = value;
    settle();
  };

  const Button = (href === undefined ? "button" : "a") as "a";
  const url = (name: string) => `url(#${id}${name})`;
  const mix = (share: number, into: string) => `color-mix(in oklab, ${color} ${share}%, ${into})`;
  const words = [
    "col-start-1 row-start-1 flex items-center justify-center gap-[0.45em]",
    "[transition:transform_240ms_cubic-bezier(0.23,1,0.32,1),opacity_160ms_ease] motion-reduce:[transform:none]",
  ].join(" ");

  return (
    <div
      {...props}
      ref={root}
      className={["flex flex-col", className].filter(Boolean).join(" ")}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: a finger has the scroll instead.
        if (event.pointerType !== "touch" && window.matchMedia(HOVER).matches) hold("hover", true);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        hold("hover", false);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // A mouse click focuses too, and must not.
        if (event.target.matches(":focus-visible")) hold("focus", true);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        hold("focus", false);
      }}
    >
      {/* Everything on the scale is measured in its own width. The button waits for the first
          thing to land: it is the weight that makes the price. */}
      <div aria-hidden className="relative mx-auto aspect-[424/446] w-[68%] select-none [container-type:inline-size]">
        <svg viewBox="142 28 424 446" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id={`${id}body`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: mix(80, "white") }} />
              <stop offset="0.45" style={{ stopColor: mix(92, "white") }} />
              <stop offset="0.86" style={{ stopColor: mix(84, "white") }} />
              <stop offset="1" style={{ stopColor: color }} />
            </linearGradient>
            <linearGradient id={`${id}side`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
              <stop offset="0.07" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.93" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.14" />
            </linearGradient>
            <linearGradient id={`${id}groove`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: mix(86, "black") }} />
              <stop offset="1" style={{ stopColor: mix(62, "white") }} />
            </linearGradient>
            <linearGradient id={`${id}glass`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1d1c20" />
              <stop offset="0.16" stopColor="#343237" />
              <stop offset="1" stopColor="#3a383d" />
            </linearGradient>
            <radialGradient id={`${id}floor`}>
              <stop offset="0.55" stopColor="#1c2550" stopOpacity="0.3" />
              <stop offset="1" stopColor="#1c2550" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="354" cy="452" rx="232" ry="30" fill={url("floor")} />
          {/* The foot, then the body. */}
          <path d="M176 440h356c-4 18-12 26-30 26H206c-18 0-26-8-30-26Z" fill="#eef2fb" />
          <path
            d="M210 186h288c17 0 26 8 29 24l25 188c5 38-12 62-48 62H204c-36 0-53-24-48-62l25-188c3-16 12-24 29-24Z"
            fill={url("body")}
          />
          <path
            d="M210 186h288c17 0 26 8 29 24l25 188c5 38-12 62-48 62H204c-36 0-53-24-48-62l25-188c3-16 12-24 29-24Z"
            fill={url("side")}
          />
          {/* The bevel along the front edge. */}
          <path d="M157 420c5 18 20 27 45 27h304c25 0 40-9 45-27-2 26-18 40-47 40H204c-29 0-45-14-47-40Z" style={{ fill: mix(90, "black") }} opacity="0.35" />
          <rect x="163" y="318" width="382" height="114" rx="57" fill={url("groove")} />
          <rect x="170" y="325" width="368" height="100" rx="50" fill={url("glass")} />
          <path d="M212 332h284" stroke="#fff" strokeOpacity="0.1" strokeWidth="3" strokeLinecap="round" />
          <g ref={display} fill="#fff">
            {Array.from({ length: figures }, (_, i) => (
              <g key={i} transform={`translate(${452 - (figures - 1 - i) * 43 - 2} 347) scale(1.22)`}>
                {BARS.map((bar, k) => (
                  <path key={k} d={bar} style={{ opacity: i === figures - 1 && k < 6 ? 1 : 0.07 }} />
                ))}
              </g>
            ))}
          </g>
          <text x="491" y="403" fill="#fff" fontSize="27" fontWeight="500">
            {unit}
          </text>
        </svg>

        <div ref={plate} className="absolute inset-0">
          <svg viewBox="142 28 424 446" className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id={`${id}tray`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c9d9e2" />
                <stop offset="1" stopColor="#e3eff4" />
              </linearGradient>
              <linearGradient id={`${id}rim`} x1="0" y1="0" x2="0.35" y2="1">
                <stop offset="0" stopColor="#fdfdff" />
                <stop offset="0.6" stopColor="#f2f1f8" />
                <stop offset="1" stopColor="#ffffff" />
              </linearGradient>
              <radialGradient id={`${id}bowl`} cx="0.5" cy="0.62" r="0.62">
                <stop offset="0" stopColor="#f0eff6" />
                <stop offset="0.6" stopColor="#ebeaf3" />
                <stop offset="1" stopColor="#d6d5e3" />
              </radialGradient>
              <linearGradient id={`${id}base`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#dcdbe8" />
                <stop offset="1" stopColor="#f3f2f9" />
              </linearGradient>
              <radialGradient id={`${id}under`}>
                <stop offset="0.6" stopColor="#27406a" stopOpacity="0.4" />
                <stop offset="1" stopColor="#27406a" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* The tray the pan stands on. */}
            <path d="M196 180h316l8 86c2 26-8 38-32 38H220c-24 0-34-12-32-38Z" fill="#cbdce6" />
            <path d="M196 174h316l8 82c2 25-8 36-32 36H220c-24 0-34-11-32-36Z" fill="#f6fcff" />
            <path d="M203 178h302l6 74c2 20-6 29-26 29H223c-20 0-28-9-26-29Z" fill={url("tray")} />
            <ellipse cx="354" cy="196" rx="164" ry="92" fill={url("under")} />
            {/* The pan: its outside, its rim, its inside, and its flat bottom. */}
            <path d="M183 162c2 62 72 108 171 108s169-46 171-108Z" fill="#c9c8d8" />
            <path d="M183 160c2 60 74 104 171 104s169-44 171-104Z" fill="#e6e5ef" />
            <ellipse cx="354" cy="156" rx="171" ry="103" fill={url("rim")} />
            <ellipse cx="354" cy="158" rx="160" ry="93" fill={url("bowl")} />
            <path d="M200 132c18-40 78-67 154-67s136 27 154 67" fill="none" stroke="#c3c2d3" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
            <ellipse cx="354" cy="178" rx="106" ry="58" fill={url("base")} />
            <path d="M249 170c8-28 52-50 105-50s97 22 105 50" fill="none" stroke="#bdbcce" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <path d="M254 194c14 25 53 42 100 42s86-17 100-42" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-x-[14%] top-[16%] flex h-[25%] items-center justify-center">
            {things.map((thing, i) => (
              <span key={i} className="relative block">
                <span
                  data-hui-shade=""
                  className="absolute inset-x-[4%] bottom-[-7%] h-[34%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(48_38_86/0.42),transparent)]"
                />
                <span
                  data-hui-thing=""
                  className="relative block [transform:translate3d(0,-13cqw,0)] motion-reduce:[transform:none]"
                >
                  {thing}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <Button
        href={href}
        {...(href === undefined ? { type: "button" } : null)}
        onClick={onBuy}
        aria-label={`${label}, ${weight} ${unit} for ${price}`}
        className={[
          "group/buy relative mt-2 block h-[54px] cursor-pointer select-none rounded-full text-[19px] font-semibold tracking-[-0.03em] text-white",
          "[-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-4",
          "[transition:transform_120ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        ].join(" ")}
        // The edge the face goes down into when it is pressed.
        style={{ backgroundColor: mix(74, "black"), outlineColor: color }}
      >
        <span
          className="grid h-[49px] overflow-hidden rounded-full [transition:transform_120ms_cubic-bezier(0.23,1,0.32,1)] group-active/buy:[transform:translateY(4px)]"
          style={{ backgroundColor: color, boxShadow: "inset 0 2.5px 0 rgb(255 255 255 / 0.32)" }}
        >
          <span className={`${words} ${weighed ? "opacity-0 [transform:translateY(-70%)] [transition-delay:240ms]! motion-reduce:[transition-delay:0ms]!" : ""}`}>{label}</span>
          <span className={`${words} ${weighed ? "[transition-delay:300ms]! motion-reduce:[transition-delay:0ms]!" : "opacity-0 [transform:translateY(70%)]"}`}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-[1.15em]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5.5 8h13l1.2 10.8a2 2 0 0 1-2 2.2H6.3a2 2 0 0 1-2-2.2Z" />
              <path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" />
            </svg>
            <span className="text-[1.15em] tabular-nums">{price}</span>
          </span>
        </span>
      </Button>
    </div>
  );
}
