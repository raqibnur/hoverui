"use client";

import * as React from "react";

type Card = {
  /** Where it goes. The whole card is the link. */
  href: string;
  /** What hangs there to be seen, and what is on the back of it. Each fills the card. */
  front: React.ReactNode;
  back: React.ReactNode;
};
type ClotheslineCardsProps = Omit<React.ComponentPropsWithoutRef<"ul">, "children"> & {
  /** What hangs on the line, left to right. Three or four fit best. */
  cards: readonly Card[];
  /** Classes for a card: its size and its corners. */
  cardClassName?: string;
  /** Classes for the line: how thick it is, and its colour. */
  lineClassName?: string;
  /** A class for the colour of the pegs. */
  pegClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/**
 * How long a finger has to stay before anything answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** A quick tap holds it this long, which is time to read what it says. */
const PRESS_HOLD_MS = 1800;

/**
 * Where the effect is being pointed at: a place on the screen, "keys" for keyboard focus, or
 * null for nowhere. A finger comes before the cursor, and the cursor before focus.
 */
type At = { x: number; y: number } | "keys" | null;

function useSlide(root: React.RefObject<HTMLElement | null>, answer: (at: At) => void) {
  const latest = React.useRef(answer);
  React.useEffect(() => {
    latest.current = answer;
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

    const settle = () => latest.current((since ? finger : null) ?? cursor ?? (keys ? "keys" : null));
    const play = () => {
      since = performance.now();
      settle();
    };
    const move = (event: PointerEvent) => {
      const at = { x: event.clientX, y: event.clientY };
      if (event.pointerType === "touch") {
        if (!finger || !event.isPrimary) return;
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
      if (event.pointerType !== "touch" || !event.isPrimary || !finger) return;
      window.clearTimeout(step);
      const cancelled = event.type === "pointercancel";
      // A tap can be over before the wait is. It still plays. A scroll was never a tap.
      if (!since && !cancelled) play();
      const left = cancelled ? 0 : PRESS_HOLD_MS - (performance.now() - since);
      step = window.setTimeout(() => {
        finger = null;
        since = 0;
        settle();
      }, Math.max(0, left));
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
      latest.current(null);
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
const RELEASE_MS = 420;
/** How far the line hangs down in the middle, in px, and how much further a card pulls it. */
const SAG = 22;
const PULL = 7;
/** How each card hangs when the air is still, in degrees. No two pegs are put on alike. */
const LIES = [-2.4, 1.7, -1.3, 2.2, -1.9];

type Hang = { angle: number; spin: number; low: number; fall: number };

/** How low the line is at a peg: most in the middle, and not at all where it is tied. */
const lowAt = (index: number, count: number) => SAG * (1 - ((2 * index + 1) / count - 1) ** 2);
const hung = ({ low, angle }: Pick<Hang, "low" | "angle">) =>
  `translate3d(0, ${low.toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg)`;
/** One straight piece of line, from one height to the next, over a share of the whole width. */
const drawn = (from: number, to: number, share: number) =>
  `translate3d(0, ${from.toFixed(2)}px, 0) skewY(atan2(${(to - from).toFixed(2)}px, ${(share * 100).toFixed(3)}cqw))`;

/**
 * Technique (G5, G12).
 *
 * The cursor is the wind. Going past, it pushes the cards the way it goes, the nearest one most,
 * and they swing from their pegs until they hang still. The one it stops at turns round, away
 * from the side it came in on, and its weight pulls the line down.
 *
 * Every card is a pendulum worked out in script, tied a little to its neighbours by the line. The
 * line is one straight piece from peg to peg, which is how a line with weights on it hangs, so
 * it is drawn with transforms alone. It all stops as soon as nothing moves. Turning round is a
 * transition on the card inside.
 *
 * G8: at rest the fronts show. On touch it follows a finger along the line, and a tap opens the
 * link. Inside something that scrolls sideways, pass `touchAction: "auto"` in `style`. G9: focus
 * on a card turns that one round. Screen readers get both sides of each. G10: under reduced
 * motion nothing swings, and the two sides fade into each other.
 */
export function ClotheslineCards({
  cards,
  cardClassName = "aspect-[5/7] w-[91%] rounded-xl",
  lineClassName = "h-[1.5px] bg-current",
  pegClassName = "text-[#d9a566]",
  className,
  ...props
}: ClotheslineCardsProps) {
  const root = React.useRef<HTMLUListElement>(null);
  const count = cards.length;
  const [open, setOpen] = React.useState(-1);
  const wind = React.useRef<{ blow: (x: number, by: number) => void; point: (index: number) => void } | null>(null);
  const was = React.useRef({ open: -1, x: null as number | null, shut: new Map<number, number>() });

  React.useEffect(() => {
    const el = root.current;
    if (!el || !count) return;
    const hangers = Array.from(el.querySelectorAll<HTMLElement>("[data-hui-hang]"));
    const pieces = Array.from(el.querySelectorAll<HTMLElement>("[data-hui-line]"));
    const reduced = window.matchMedia(REDUCED);
    const state: Hang[] = hangers.map((_, i) => ({ angle: LIES[i % LIES.length], spin: 0, low: lowAt(i, count), fall: 0 }));
    let pointed = -1;
    let frame = 0;
    let then = 0;

    const show = () => {
      state.forEach((card, i) => {
        hangers[i].style.transform = hung(card);
      });
      pieces.forEach((piece, i) => {
        const share = i === 0 || i === count ? 0.5 / count : 1 / count;
        piece.style.transform = drawn(state[i - 1]?.low ?? 0, state[i]?.low ?? 0, share);
      });
    };
    const rest = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      state.forEach((card, i) => Object.assign(card, { angle: LIES[i % LIES.length], spin: 0, low: lowAt(i, count), fall: 0 }));
      show();
    };
    const advance = (seconds: number) => {
      let calm = true;
      /** How far each is from the way it hangs, so that at rest nobody pulls on anybody. */
      const swung = state.map(({ angle }, i) => angle - LIES[i % LIES.length]);
      state.forEach((card, i) => {
        const on = i === pointed;
        // The one being read hangs straight, and does not swing about.
        const off = card.angle - (on ? 0 : LIES[i % LIES.length]);
        const beside = [swung[i - 1], swung[i + 1]].filter((far) => far !== undefined);
        const tug = beside.reduce((sum, far) => sum + far - swung[i], 0) * (on ? 0 : 2);
        card.spin += (-off * 40 - card.spin * (on ? 9 : 3) + tug) * seconds;
        card.angle = Math.max(-20, Math.min(20, card.angle + card.spin * seconds));
        const to = lowAt(i, count) + (on ? PULL : Math.abs(i - pointed) === 1 && pointed >= 0 ? PULL * 0.35 : 0);
        card.fall += ((to - card.low) * 190 - card.fall * 13) * seconds;
        card.low += card.fall * seconds;
        // At the end of a swing a card is still for a moment too, so where it is counts as well.
        if (Math.abs(off) > 0.15 || Math.abs(card.spin) + Math.abs(card.fall) + Math.abs(card.low - to) > 0.35) calm = false;
      });
      return calm;
    };
    const tick = (now: number) => {
      // After a slow frame it carries on from there, and does not jump.
      const passed = Math.min(0.05, (now - then) / 1000);
      then = now;
      // The first frame can be stamped before the move that asked for it. Nothing is known yet.
      let calm = false;
      for (let left = passed; left > 0; left -= 1 / 120) calm = advance(Math.min(left, 1 / 120));
      show();
      if (calm && pointed < 0) return rest();
      frame = calm ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame || reduced.matches) return;
      then = performance.now();
      frame = requestAnimationFrame(tick);
    };

    wind.current = {
      blow(x, by) {
        const box = el.getBoundingClientRect();
        const wide = box.width / count;
        state.forEach((card, i) => {
          const away = (x - box.left) / wide - i - 0.5;
          // It hangs down, so a push to the right swings the bottom right: a turn to the left.
          card.spin -= Math.max(-30, Math.min(30, by)) * (i === pointed ? 0.5 : 2.6) * Math.exp(-away * away * 1.4);
          card.spin = Math.max(-150, Math.min(150, card.spin));
        });
        wake();
      },
      point(index) {
        pointed = index;
        wake();
      },
    };
    rest();
    reduced.addEventListener("change", rest);
    return () => {
      wind.current = null;
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", rest);
    };
  }, [count]);

  useSlide(root, (at) => {
    const el = root.current;
    if (!el) return;
    const cells = Array.from(el.querySelectorAll<HTMLElement>("[data-hui-cell]"));
    const last = was.current;
    let next = -1;
    if (at === "keys") next = cells.findIndex((cell) => cell.contains(document.activeElement));
    else if (at) {
      if (last.x !== null) wind.current?.blow(at.x, at.x - last.x);
      // The cells do not move when the cards in them do.
      next = cells.findIndex((cell) => {
        const box = cell.getBoundingClientRect();
        return at.x >= box.left && at.x < box.right && at.y >= box.top && at.y <= box.bottom;
      });
    }
    last.x = at && at !== "keys" ? at.x : null;
    if (next === last.open) return;
    if (last.open >= 0) last.shut.set(last.open, performance.now());
    if (next >= 0 && performance.now() - (last.shut.get(next) ?? -RELEASE_MS) >= RELEASE_MS) {
      const box = cells[next].getBoundingClientRect();
      const left = !at || at === "keys" || at.x < box.left + box.width / 2;
      cells[next].style.setProperty("--hui-turn", left ? "180deg" : "-180deg");
    }
    last.open = next;
    setOpen(next);
    wind.current?.point(next);
  });

  const side = "absolute inset-0 block overflow-hidden rounded-[inherit] backface-hidden motion-reduce:[transition:opacity_140ms_ease]";
  return (
    <ul
      {...props}
      ref={root}
      className={["@container relative isolate grid list-none pt-3 [-webkit-tap-highlight-color:transparent]", className].filter(Boolean).join(" ")}
      style={{ touchAction: "pan-y pinch-zoom", ...props.style, gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      {cards.map(({ href, front, back }, index) => {
        const on = index === open;
        const line = (from: number, to: number, share: number, place: string, nail?: string) => (
          <span
            data-hui-line=""
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 -z-10 block origin-top-left ${place} ${lineClassName}`}
            style={{ transform: drawn(from, to, share) }}
          >
            {nail && <span className={`absolute -top-[2px] size-[6px] rounded-full bg-inherit ${nail}`} />}
          </span>
        );
        const low = lowAt(index, count);
        return (
          <li key={index} data-hui-cell="" className="relative" style={{ paddingBottom: SAG + PULL }}>
            {/* The line, behind every card and peg, also those that are open.
                Here is this one's half to the left, and on the last one, what is left of it. */}
            {index === 0 && line(0, low, 0.5 / count, "left-0 w-1/2", "left-0")}
            {index > 0 && line(lowAt(index - 1, count), low, 1 / count, "-left-1/2 w-full")}
            {index === count - 1 && line(low, 0, 0.5 / count, "left-1/2 w-1/2", "right-0")}
            <div
              data-hui-hang=""
              className={`relative origin-top ${on ? "z-10" : ""}`}
              style={{ transform: hung({ low, angle: LIES[index % LIES.length] }) }}
            >
              <a
                href={href}
                draggable={false}
                className={[
                  "group/card relative mx-auto block perspective-[900px] [-webkit-touch-callout:none]",
                  "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
                  "focus-visible:outline-none",
                  cardClassName,
                ].join(" ")}
              >
                <span
                  className={[
                    "absolute inset-0 block origin-top rounded-[inherit] transform-3d motion-reduce:![transform:none]",
                    // It grows down from its peg. The ring is on what grows, or the card would cover it.
                    "outline-offset-4 group-focus-visible/card:outline-2 group-focus-visible/card:outline-current",
                    on
                      ? "[transform:scale(1.07)_rotateY(var(--hui-turn,180deg))] [transition:transform_260ms_cubic-bezier(0.34,1.4,0.64,1)]"
                      : "[transition:transform_420ms_cubic-bezier(0.23,1,0.32,1)]",
                  ].join(" ")}
                >
                  <span className={`${side} ${on ? "motion-reduce:opacity-0" : ""}`}>{front}</span>
                  <span
                    className={`${side} [transform:rotateY(180deg)] motion-reduce:[transform:none] ${on ? "" : "motion-reduce:opacity-0"}`}
                  >
                    {back}
                  </span>
                </span>
              </a>
              <svg
                viewBox="0 0 14 34"
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 left-1/2 z-10 block w-[clamp(9px,3.2cqw,16px)] -translate-x-1/2 -translate-y-[40%] ${pegClassName}`}
              >
                <path d="M1 3a2 2 0 0 1 2-2h3.5v32H4.5L1 21ZM13 3a2 2 0 0 0-2-2H7.5v32h2L13 21Z" fill="currentColor" />
                <path d="M7.5 1H11a2 2 0 0 1 2 2v18L9.5 33h-2Z" fill="#000" opacity="0.16" />
                <path d="M0 14.5h14M0 17h14" stroke="#3b3a40" strokeWidth="1.3" />
              </svg>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
