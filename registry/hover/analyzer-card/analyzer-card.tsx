"use client";

import * as React from "react";

type AnalyzerCardProps = React.ComponentPropsWithoutRef<"div"> & {
  /**
   * The card. Put `data-read="Oat milk"` on anything in it that can be read, an empty box over
   * part of a photo included. `data-sure` is how certain it can get, up to 1, and `data-tone` is
   * the colour of its mark. The first five are listed by their initials.
   */
  children: React.ReactNode;
  /** What it says over anything else. */
  nothing?: string;
  /** Called with the name being read, and with `null` when it stops. */
  onRead?: (name: string | null) => void;
};

type Part = { name: string; sure: number; tone: string; x: number; y: number; w: number; h: number };
type At = { x: number; y: number };

/** Following the cursor: G3's tracking band. */
const TRACK_MS = 110;
/** The target closing on the cursor, and letting go of it. */
const ENTER_MS = 200;
const LEAVE_MS = 360;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
/** Half the target's width, and how far the readout stands off it, in px. */
const HALF = 24;
const OFF = 12;
/** How far the readout may stick out of the card, above it and at either side. */
const OVER = 16;
const REACH = 88;
/** How near it goes to the edge of the window, or of anything that would cut it off. */
const EDGE = 8;
/** A mark is dropped each time the cursor has gone this far. */
const EVERY = 15;
const MARKS = 18;
const MARK_MS = 640;
/** Below this it is not sure enough to name anything. */
const NAMED = 0.3;
/**
 * How long a finger has to stay before it answers. Every scroll that starts here begins as a
 * press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** A quick tap holds the readout this long: enough to read it. */
const PRESS_HOLD_MS = 1600;

const HOVER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const two = (value: number) => value.toFixed(2);
const short = (value: number) => two(Math.min(0.99, value)).slice(1);

/** How sure it is of a part from here: all but certain inside it, and fading out past its edge. */
const certainty = (part: Part, { x, y }: At) => {
  const away = Math.max(Math.abs(x - part.x) / part.w, Math.abs(y - part.y) / part.h);
  return part.sure * (away < 1 ? 1 - 0.28 * away * away : 0.72 * Math.exp(-3.2 * (away - 1)));
};

/**
 * Technique (G5, G12, G14).
 *
 * The parts are measured once, when the cursor comes in, and every figure on the readout is
 * worked out from where it is among them. Nothing is random but the marks it leaves behind.
 *
 * The target and its readout are two transforms on one transition, so they stay together. The
 * readout slides along when it would stick out too far, and goes under the target near the top. The marks are a fixed set, used over again, and each runs one animation.
 *
 * G8: on touch the target comes to a press, and follows it across, and a tap holds it long
 * enough to read. `touch-action` leaves vertical swipes to the page. Inside something that scrolls
 * sideways, pass `touchAction: "auto"` in `style`. G9: keyboard focus reads the first part.
 * G10: under reduced motion the target is put where it is needed, and leaves no marks.
 */
export function AnalyzerCard({
  children,
  nothing = "Nothing",
  onRead,
  className,
  ...props
}: AnalyzerCardProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const target = React.useRef<HTMLDivElement>(null);
  const frame = React.useRef<SVGSVGElement>(null);
  const lead = React.useRef<SVGSVGElement>(null);
  const readout = React.useRef<HTMLDivElement>(null);
  const label = React.useRef<HTMLSpanElement>(null);
  const tone = React.useRef<HTMLSpanElement>(null);
  const place = React.useRef<HTMLSpanElement>(null);
  const list = React.useRef<HTMLSpanElement>(null);
  const marks = React.useRef<HTMLSpanElement>(null);

  const parts = React.useRef<Part[]>([]);
  /** How far left and right of the card's own left side the readout may go. */
  const room = React.useRef({ least: 0, most: 0 });
  /** Hover and focus are held apart so one ending never cancels the other. */
  const cursor = React.useRef<At | null>(null);
  const focused = React.useRef(false);
  /** A finger: where it is, and when the target answered it. 0 while the press still waits. */
  const finger = React.useRef<(At & { since: number }) | null>(null);
  const step = React.useRef<number | undefined>(undefined);
  const live = React.useRef(false);
  const told = React.useRef<string | null>(null);
  const trail = React.useRef({ x: 0, y: 0, next: 0 });

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  const measure = () => {
    const card = root.current;
    if (!card) return;
    const box = card.getBoundingClientRect();
    parts.current = Array.from(card.querySelectorAll<HTMLElement>("[data-read]"), (el) => {
      const at = el.getBoundingClientRect();
      return {
        name: el.dataset.read || nothing,
        sure: Number(el.dataset.sure) || 0.96,
        tone: el.dataset.tone || "#ff7a1a",
        x: at.left + at.width / 2 - box.left,
        y: at.top + at.height / 2 - box.top,
        w: at.width / 2 || 1,
        h: at.height / 2 || 1,
      };
    });
    let least = -box.left;
    let most = document.documentElement.clientWidth - box.left;
    for (let el = card.parentElement; el && el !== document.body; el = el.parentElement) {
      if (getComputedStyle(el).overflowX === "visible") continue;
      const around = el.getBoundingClientRect();
      least = Math.max(least, around.left - box.left);
      most = Math.min(most, around.right - box.left);
    }
    room.current = { least: Math.max(-REACH, least + EDGE), most: Math.min(box.width + REACH, most - EDGE) };
    // One initial and one figure for each. Their number only changes with the card's contents.
    const rows = list.current;
    if (!rows) return;
    const listed = parts.current.slice(0, 5);
    if (rows.childElementCount === listed.length) return;
    rows.replaceChildren(
      ...listed.map(({ name }) => {
        const row = document.createElement("span");
        row.append(name[0].toUpperCase(), document.createElement("b"));
        return row;
      }),
    );
  };

  const drop = (at: At, hot?: string) => {
    const set = marks.current?.children;
    if (!set?.length) return;
    const el = set[trail.current.next++ % set.length] as HTMLElement;
    const angle = Math.random() * Math.PI * 2;
    const far = hot ? 6 + Math.random() * 8 : 14 + Math.random() * 26;
    const x = at.x + Math.cos(angle) * far;
    const y = at.y + Math.sin(angle) * far;
    const size = hot ? 0.9 : 0.35 + Math.random() * 0.65;
    el.style.setProperty("--dot", hot ?? "currentColor");
    const here = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${size.toFixed(2)})`;
    el.animate(
      [
        { opacity: 0, transform: here },
        { opacity: 1, transform: here, offset: 0.07 },
        { opacity: 1, transform: here, offset: 0.34, easing: OUT },
        { opacity: 0, transform: `${here} translateY(5px)` },
      ],
      { duration: MARK_MS },
    );
  };

  const read = (at: At) => {
    const all = parts.current.map((part) => certainty(part, at));
    const most = Math.max(0, ...all);
    const best = most >= NAMED ? parts.current[all.indexOf(most)] : null;
    const card = root.current;
    if (!card || !label.current || !tone.current || !place.current || !list.current) return best;
    label.current.textContent = `${best?.name ?? nothing}-${two(most)}`;
    tone.current.style.backgroundColor = best?.tone ?? "transparent";
    const share = (value: number, of: number) => (value / of).toFixed(3).replace(/^0/, "");
    place.current.textContent = `X${share(at.x, card.offsetWidth)} Y${share(at.y, card.offsetHeight)}`;
    Array.from(list.current.children, (row, i) => {
      const figure = row.lastElementChild as HTMLElement;
      figure.textContent = short(all[i]);
      figure.style.color = all[i] >= NAMED ? "#0d0d0d" : "";
    });
    return best;
  };

  const aim = (raw: At) => {
    const card = root.current;
    const box = readout.current;
    if (!card || !box || !target.current || !lead.current || !frame.current) return;
    // Held to the card, because a finger can slide off the side and still be followed.
    const at = {
      x: Math.min(card.offsetWidth, Math.max(0, raw.x)),
      y: Math.min(card.offsetHeight, Math.max(0, raw.y)),
    };
    const best = read(at);
    const still = window.matchMedia(REDUCED).matches;
    const wide = box.offsetWidth;
    const under = at.y - HALF - OFF - box.offsetHeight < -OVER;
    const { least, most } = room.current;
    const x = Math.min(HALF + OFF + 6, Math.max(least, most - wide) - at.x);
    const y = under ? HALF + OFF : -HALF - OFF - box.offsetHeight;
    const moves: [Element & ElementCSSInlineStyle, string][] = [
      [target.current, `translate3d(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px,0)`],
      [box, `translate3d(${x.toFixed(1)}px,${y}px,0)`],
      [lead.current, `scale(${x + wide < HALF + OFF ? -1 : 1},${under ? -1 : 1})`],
    ];
    moves.forEach(([el, to], i) => {
      // It opens where the cursor is, not on the way there. The line only ever flips.
      el.style.transition = still || !live.current || i === 2 ? "none" : `transform ${TRACK_MS}ms ${OUT}`;
      el.style.transform = to;
    });

    if (!live.current) {
      live.current = true;
      trail.current.x = at.x;
      trail.current.y = at.y;
      void target.current.getBoundingClientRect();
      target.current.style.opacity = "1";
      target.current.style.transition = `opacity ${ENTER_MS * 0.6}ms ease`;
      frame.current.style.transition = still ? "none" : `transform ${ENTER_MS}ms ${OUT}`;
      frame.current.style.transform = "scale(1)";
    } else if (!still) {
      const { x: fromX, y: fromY } = trail.current;
      const gone = Math.hypot(at.x - fromX, at.y - fromY);
      const count = Math.min(4, Math.floor(gone / EVERY));
      for (let i = 1; i <= count; i++) {
        drop({ x: fromX + ((at.x - fromX) * i) / count, y: fromY + ((at.y - fromY) * i) / count });
      }
      if (count) Object.assign(trail.current, at);
    }
    const name = best?.name ?? null;
    if (name === told.current) return;
    told.current = name;
    if (best && !still) {
      drop(at, best.tone);
      drop(at, best.tone);
    }
    onRead?.(name);
  };

  const stop = () => {
    if (!live.current || !target.current || !frame.current) return;
    live.current = false;
    const still = window.matchMedia(REDUCED).matches;
    target.current.style.transition = `opacity ${LEAVE_MS}ms ease`;
    target.current.style.opacity = "0";
    frame.current.style.transition = still ? "none" : `transform ${LEAVE_MS}ms ${OUT}`;
    frame.current.style.transform = "scale(1.5)";
    if (told.current === null) return;
    told.current = null;
    onRead?.(null);
  };

  /** Whatever still holds it: a finger, then the cursor, then focus, then nothing. */
  const settle = () => {
    const first = parts.current[0];
    if (finger.current?.since) aim(finger.current);
    else if (cursor.current) aim(cursor.current);
    else if (focused.current && first) aim(first);
    else stop();
  };

  const within = (event: React.PointerEvent): At => {
    const box = root.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const answerFinger = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    settle();
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) answerFinger();
    const left = cancelled ? 0 : Math.max(0, PRESS_HOLD_MS - (performance.now() - finger.current.since));
    step.current = window.setTimeout(() => {
      finger.current = null;
      settle();
    }, left);
  };

  const line = { fill: "none", strokeLinecap: "square" } as const;
  const corners = "M9 1H1V9M39 1H47V9M9 47H1V39M39 47H47V39";

  return (
    <div
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: this path is for a cursor. A finger has its own below, on any device.
        if (event.pointerType === "touch" || !window.matchMedia(HOVER).matches) return;
        measure();
        cursor.current = within(event);
        settle();
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        if (!event.isPrimary) return;
        if (event.pointerType === "touch") {
          if (!finger.current) return;
          Object.assign(finger.current, within(event));
          // While the press is still waiting, this only remembers where the finger has got to.
          if (finger.current.since) settle();
        } else if (cursor.current) {
          cursor.current = within(event);
          settle();
        }
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        // A finger leaves the moment it lifts, and has its own ending.
        if (event.pointerType === "touch" || !cursor.current) return;
        cursor.current = null;
        settle();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // Pressing takes over from the keyboard.
        focused.current = false;
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        measure();
        finger.current = { ...within(event), since: 0 };
        step.current = window.setTimeout(answerFinger, PRESS_WAIT_MS);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(true);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: a mouse click focuses too, and must not.
        if (!event.target.matches(":focus-visible")) return;
        focused.current = true;
        measure();
        settle();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        if (!focused.current) return;
        focused.current = false;
        settle();
      }}
      className={[
        // A slow finger is a slide here, and not the start of a text selection. A mouse may select.
        "[-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] pointer-coarse:select-none",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        touchAction: "pan-y pinch-zoom",
        ...props.style,
        // The target is placed from this box, and stays above everything in it.
        position: "relative",
        isolation: "isolate",
      }}
    >
      {children}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 select-none text-[#0d0d0d]">
        <span ref={marks}>
          {Array.from({ length: MARKS }, (_, i) => (
            <span
              key={i}
              className={[
                "absolute top-0 left-0 -mt-[7px] -ml-[7px] flex size-3.5 items-center justify-center border-[1.5px] border-current opacity-0 shadow-[0_0_0_1px_rgb(255_255_255/0.55)]",
                // Most are empty, some have a dot, and some a smaller square inside.
                i % 3 === 1 && "after:size-1 after:bg-[var(--dot)] after:content-['']",
                i % 6 === 2 && "after:size-1.5 after:border after:border-[var(--dot)] after:content-['']",
              ]
                .filter(Boolean)
                .join(" ")}
            />
          ))}
        </span>
        <div ref={target} className="absolute top-0 left-0 opacity-0">
          <svg
            ref={frame}
            viewBox="0 0 48 48"
            className="absolute -top-6 -left-6 size-12 overflow-visible [transform:scale(1.5)]"
          >
            <path d={corners} {...line} stroke="#fff" strokeOpacity="0.85" strokeWidth="4" />
            <path d={corners} {...line} stroke="currentColor" strokeWidth="1.75" />
          </svg>
          <svg ref={lead} viewBox="-48 -48 96 96" className="absolute -top-12 -left-12 size-24 overflow-visible">
            <path d="M24-24 40-40H44" {...line} stroke="#fff" strokeOpacity="0.85" strokeWidth="4" />
            <path d="M24-24 40-40H44" {...line} stroke="currentColor" strokeWidth="1.75" />
          </svg>
          <div ref={readout} className="absolute top-0 left-0 flex w-max flex-col items-start font-mono text-[12px] leading-none">
            <span className="flex items-center gap-1.5 bg-[#0d0d0d] px-2 py-[5px] text-[13px] font-medium tracking-[0.02em] whitespace-nowrap text-white uppercase">
              <span ref={tone} className="size-2 shrink-0 border border-white/80" />
              <span ref={label} />
            </span>
            <span className="flex flex-col gap-[5px] bg-white px-2 py-1.5 text-[#5e5e5e]">
              <span ref={place} className="whitespace-pre" />
              <span ref={list} className="flex gap-[7px] [&_b]:font-normal" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
