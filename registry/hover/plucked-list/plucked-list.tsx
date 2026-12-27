"use client";

import * as React from "react";

type PluckedListProps = React.ComponentPropsWithoutRef<"ul"> & {
  /** The rows, one child each. Each is put in its own `li`. Leave padding for the strings. */
  children: React.ReactNode;
  /** How far a string can be pulled before it slips off, in px. */
  reach?: number;
  /** Classes for every string: colour and thickness. */
  stringClassName?: string;
};

/** How long a string sounds: G3's release band. */
const RING_MS = 450;
/** One swing there and back. Three and a half of them fit, which reads as a string. */
const SWING_MS = 128;
/** How fast it dies away. Under half a pixel is left when it stops. */
const DECAY_MS = 130;
/** Between one string and the next when the list is strummed by scrolling to it. */
const STRUM_MS = 60;
/** How long the list has to stay on screen first, so scrolling past does not spend it. */
const SEEN_WAIT_MS = 200;
/** A string at rest. It is brighter while it sounds. */
const QUIET = "0.65";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const now = () => performance.now();
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** One string. `at` is where along it, 0 to 1, it was last touched. */
type Str = { el: HTMLElement; y: number; at: number; pull: number; raf: number; kept: boolean };

const draw = (s: Str, pull: number, at = s.at) => {
  s.pull = pull;
  s.at = at;
  const [left, right] = Array.from(s.el.children) as HTMLElement[];
  const slope = Number((pull / (s.el.offsetWidth || 1)).toFixed(5));
  left.style.transform = `matrix(${at.toFixed(4)}, ${slope}, 0, 1, 0, 0)`;
  right.style.transform = `matrix(${(1 - at).toFixed(4)}, ${-slope}, 0, 1, 0, 0)`;
};

/** A string the keyboard is resting on stays lit whatever else happens to it. */
const light = (s: Str, on: boolean) => {
  s.el.style.transition = `opacity ${on ? 120 : RING_MS}ms ease`;
  s.el.style.opacity = on || s.kept ? "1" : QUIET;
};

const keep = (s: Str, on: boolean) => {
  s.kept = on;
};

/**
 * Technique (G5, G12, G14).
 *
 * A plucked string is two straight lines that meet where it is held. Each half is a full-width
 * rule, given the matrix that puts one end at the frame and the other at the finger, so the
 * bend is transform alone and the rule keeps its thickness however far it is pulled.
 *
 * The list listens, not the strings. A string wide enough to catch the cursor by itself would
 * lie over the rows and take their clicks. Knowing every string's height also means a fast
 * sweep plucks each one it crossed, even when the browser saw the cursor on neither side.
 *
 * Letting go is a damped swing worked out per frame. The pull is always a known number, so a
 * string caught again while it sounds is taken from where it is.
 *
 * G8: at rest these are plain dividers. A finger cannot run down a vertical list, since that
 * scrolls the page, so on touch the strings are strummed once, when the list is first on
 * screen. That begins and ends at rest, so a list already there on load does it too.
 *
 * G10: under reduced motion a string that is crossed brightens and does not move.
 */
export function PluckedList({
  reach = 11,
  stringClassName = "h-px bg-current",
  className,
  children,
  ...props
}: PluckedListProps) {
  const root = React.useRef<HTMLUListElement>(null);
  const strings = React.useRef<Str[]>([]);
  /** The string the cursor is pulling, if any. */
  const held = React.useRef<Str | null>(null);
  /** The cursor's last height, from the top of the list. Null until its first move. */
  const before = React.useRef<number | null>(null);
  const inside = React.useRef(false);

  /** Read when the list is strummed, so that a new reach does not strum it again. */
  const strumReach = React.useRef(reach);
  React.useEffect(() => {
    strumReach.current = reach;
  }, [reach]);

  /** Where every string is, measured on arrival and when the list changes size. */
  const measure = React.useCallback(() => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    strings.current = Array.from(el.querySelectorAll<HTMLElement>("[data-hui-string]"), (s) => {
      const known = strings.current.find((k) => k.el === s);
      const y = s.getBoundingClientRect().top - top;
      return known ? Object.assign(known, { y }) : { el: s, y, at: 0.5, pull: 0, raf: 0, kept: false };
    });
  }, []);

  /** Lets a string go from `pull`, held at `at`, and lets it sound. */
  const ring = React.useCallback((s: Str, pull: number, at = s.at) => {
    s.at = at;
    cancelAnimationFrame(s.raf);
    // Bright at once, because the fade that follows is the length of the sound.
    s.el.style.transition = "none";
    s.el.style.opacity = "1";
    void s.el.offsetWidth;
    const start = now();
    if (window.matchMedia(REDUCED).matches) {
      const wait = () => {
        if (now() - start < 160) s.raf = requestAnimationFrame(wait);
        else light(s, false);
      };
      return wait();
    }
    light(s, false);
    const tick = () => {
      const t = now() - start;
      if (t >= RING_MS) return draw(s, 0);
      draw(s, pull * Math.cos((2 * Math.PI * t) / SWING_MS) * Math.exp(-t / DECAY_MS));
      s.raf = requestAnimationFrame(tick);
    };
    tick();
  }, []);

  /** Ends what the keyboard left lit. */
  const unkeep = React.useCallback(() => {
    for (const s of strings.current) {
      if (!s.kept) continue;
      keep(s, false);
      if (s !== held.current) light(s, false);
    }
  }, []);

  const letGo = () => {
    const s = held.current;
    held.current = null;
    if (!s) return;
    // Something is owed even to a string let go the instant it was touched, which is how the
    // outermost two always end: the cursor is off the list as soon as it has crossed them.
    ring(s, Math.sign(s.pull || 1) * Math.max(Math.abs(s.pull), reach * 0.6));
  };

  /** Moves the cursor to height `y`, plucking whatever it crosses on the way. */
  const moveTo = (y: number, clientX: number) => {
    const el = root.current;
    const from = before.current;
    before.current = y;
    if (!el || from === null) return;
    const box = el.getBoundingClientRect();
    const at = clamp((clientX - box.left) / box.width, 0.02, 0.98);
    const still = window.matchMedia(REDUCED).matches;

    if (held.current) {
      const s = held.current;
      if (Math.abs(y - s.y) <= reach) {
        if (!still) draw(s, y - s.y, at);
        return;
      }
      s.pull = Math.sign(y - s.y) * reach;
      letGo();
    }
    const down = y > from;
    for (const s of strings.current) {
      if (down ? !(from < s.y && y >= s.y) : !(from > s.y && y <= s.y)) continue;
      if (still || Math.abs(y - s.y) > reach) ring(s, down ? reach : -reach, at);
      else {
        letGo();
        cancelAnimationFrame(s.raf);
        held.current = s;
        light(s, true);
        draw(s, y - s.y, at);
      }
    }
  };

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const resized = new ResizeObserver(() => {
      // A row that is removed with focus in it may send no blur.
      if (!el.contains(document.activeElement)) unkeep();
      if (inside.current) measure();
    });
    resized.observe(el);
    const stop = () => {
      resized.disconnect();
      for (const s of strings.current) {
        cancelAnimationFrame(s.raf);
        draw(s, 0);
        light(s, false);
      }
    };
    if (window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED).matches) return stop;

    let wait: number | undefined;
    const timers: number[] = [];
    const strum = () => {
      observer.disconnect();
      measure();
      // Closer together in a long list, so the whole of it is over well inside G8's limit.
      const gap = Math.min(STRUM_MS, 1500 / strings.current.length);
      strings.current.forEach((s, i) => {
        timers.push(
          window.setTimeout(() => {
            // As a thumb falls across them, each is met a little further along.
            ring(s, strumReach.current, 0.35 + (0.3 * i) / Math.max(1, strings.current.length - 1));
          }, i * gap),
        );
      });
    };
    const observer = new IntersectionObserver(
      (entries) => {
        // Started again at each step, so a list that is only scrolled past is still to play.
        window.clearTimeout(wait);
        const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
        if (isIntersecting) {
          wait = window.setTimeout(strum, intersectionRatio >= 0.6 ? SEEN_WAIT_MS : 500);
        }
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(wait);
      timers.forEach((t) => window.clearTimeout(t));
      stop();
    };
  }, [measure, ring, unkeep]);

  /** The list's own row that something is in. A row may have lists inside it. */
  const rowOf = (target: EventTarget | null) =>
    target instanceof Node
      ? Array.from(root.current?.children ?? []).find((li) => li.contains(target))
      : undefined;

  const string = (edge: string) => (
    <span
      data-hui-string=""
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-10 block ${edge} ${stringClassName}`}
      // Its colour is drawn by the halves, which inherit it.
      style={{ opacity: QUIET, backgroundColor: "transparent" }}
    >
      <span className={`absolute inset-x-0 top-0 block ${stringClassName}`} style={{ transformOrigin: "0 0", transform: "matrix(0.5, 0, 0, 1, 0, 0)" }} />
      <span className={`absolute inset-x-0 top-0 block ${stringClassName}`} style={{ transformOrigin: "100% 0", transform: "matrix(0.5, 0, 0, 1, 0, 0)" }} />
    </span>
  );

  return (
    <ul
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        // G7: this path is for a cursor. A finger here is a scroll.
        if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
        inside.current = true;
        before.current = null;
        measure();
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event);
        if (!inside.current || event.pointerType === "touch") return;
        const y = event.clientY - event.currentTarget.getBoundingClientRect().top;
        // The first move also says where the cursor came from, so the string at the edge it
        // came in over is plucked, and none is when it came in from the side.
        if (before.current === null) before.current = y - event.movementY;
        moveTo(y, event.clientX);
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        if (!inside.current || event.pointerType === "touch") return;
        moveTo(event.clientY - event.currentTarget.getBoundingClientRect().top, event.clientX);
        inside.current = false;
        letGo();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        // Pressing takes over from the keyboard. The browser sends no focus event for it.
        unkeep();
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        // G9: tabbing to a row crosses the string between it and where focus was. A mouse
        // click focuses too, and must not.
        if (!event.target.matches(":focus-visible")) return;
        const item = rowOf(event.target);
        if (!item) return;
        // From one control to another in the same row, no string is crossed.
        const same = item === rowOf(event.relatedTarget);
        if (same && strings.current.some((s) => s.kept)) return;
        const row = item.getBoundingClientRect();
        measure();
        const y = row.top - event.currentTarget.getBoundingClientRect().top;
        const up =
          !same &&
          event.relatedTarget instanceof Element &&
          event.relatedTarget.getBoundingClientRect().top > row.top;
        const edge = up ? y + row.height : y;
        const nearest = strings.current.reduce((a, b) =>
          Math.abs(b.y - edge) < Math.abs(a.y - edge) ? b : a,
        );
        // It sounds, and then stays lit for as long as focus stays in the row.
        keep(nearest, true);
        if (same) light(nearest, true);
        else if (nearest !== held.current) ring(nearest, up ? -reach : reach, 0.5);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        const item = rowOf(event.target);
        if (item && item === rowOf(event.relatedTarget)) return;
        unkeep();
      }}
      className={className}
    >
      {React.Children.toArray(children).map((row, i) => (
        <li key={React.isValidElement(row) ? row.key : i} className="relative">
          {i === 0 ? string("top-0") : null}
          {row}
          {string("bottom-0")}
        </li>
      ))}
    </ul>
  );
}
