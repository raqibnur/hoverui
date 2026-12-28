"use client";

import * as React from "react";

type Bill = {
  /** The day of the month it is taken. A day has room for one: add up those that share it. */
  date: number;
  amount: number;
  /** What it is for. A word or two: the date is put after it. */
  name: string;
  /** Its picture, on the back of the block. Pass its logo, or anything that fills a square. */
  icon: React.ReactNode;
  /** Classes for the back of its block: a background and a text colour. */
  className?: string;
};
type SubscriptionCalendarProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /** Everything that is paid for this month. */
  bills: readonly Bill[];
  /** What the month is called. */
  month: string;
  /** How many days it has. */
  days: number;
  /** The weekday it starts on: 0 for Monday, 6 for Sunday. */
  startsOn: number;
  /** Shown before every amount. */
  currency?: string;
  /** What it says under the total. */
  summary?: string;
  /** Classes for the total. */
  figureClassName?: string;
  /** Classes for the line under the total. */
  summaryClassName?: string;
  /** Classes for the name of the month. */
  monthClassName?: string;
  /** Classes for the lines between the weeks. */
  ruleClassName?: string;
  /** Classes for the front of a block, with the amount on it. */
  blockClassName?: string;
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
    // The days take no focus themselves. What does is the link or the button they are in.
    const around = host.closest<HTMLElement>("a,button,[role=button],summary") ?? host;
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
    around.addEventListener("focusin", focus);
    around.addEventListener("focusout", blur);
    return () => {
      window.clearTimeout(step);
      latest.current(null);
      host.removeEventListener("pointerenter", move);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerup", end);
      host.removeEventListener("pointercancel", end);
      around.removeEventListener("focusin", focus);
      around.removeEventListener("focusout", blur);
    };
  }, [root]);
}

/** The figure closes on where it is going by about 63% in this long. */
const COUNT_TAU = 70;
const RELEASE_MS = 420;
const REDUCED = "(prefers-reduced-motion: reduce)";
/** How each block is put down, in degrees. Nobody sticks them on quite straight. */
const LIES = [-3, 4, -5, 3, 6, -4];

/**
 * Technique (G5, G12).
 *
 * A month with an amount on the days that something is paid. Point at an amount and its block
 * turns over, away from the side you came in on, and what it pays for is on the back. The figure
 * in the corner goes from the total to that one amount, and back, while the rest of the month
 * steps out of the light.
 *
 * A block has two sides, and turning it is one transform. Which way it turns is settled as you
 * come in, and kept until it has gone all the way back.
 *
 * G8: at rest it is the month, with every amount showing. On touch a finger turns over what it is
 * on, and a tap holds for long enough to read. Inside something that scrolls sideways, pass
 * `touchAction: "auto"` in `style`. If all of it is one link, give the link
 * `-webkit-touch-callout: none`, or Safari picks the link up under a finger that goes slowly.
 * G9: focus on the link or button around it turns them all over,
 * one after another. Screen readers get the list of what is paid and when. G10: under reduced
 * motion a block fades from one side to the other.
 */
export function SubscriptionCalendar({
  bills,
  month,
  days,
  startsOn,
  currency = "$",
  summary,
  figureClassName,
  summaryClassName,
  monthClassName,
  ruleClassName = "border-current/15",
  blockClassName = "bg-black text-white",
  className,
  ...props
}: SubscriptionCalendarProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const figure = React.useRef<HTMLSpanElement>(null);
  const frame = React.useRef(0);
  const total = bills.reduce((sum, { amount }) => sum + amount, 0);
  /** Cents only where there are some, and then on every amount. */
  const cents = bills.some(({ amount }) => amount % 1) ? 2 : 0;
  const shown = React.useRef(total);
  /** The bill that is turned over, or all of them. */
  const [open, setOpen] = React.useState<number | "all" | null>(null);
  const was = React.useRef<{ open: number | "all" | null; shut: Map<number, number> }>({
    open: null,
    shut: new Map(),
  });

  const count = (to: number) => {
    let then = performance.now();
    if (window.matchMedia(REDUCED).matches) shown.current = to;
    const tick = (time: number) => {
      const passed = Math.min(64, Math.max(0, time - then));
      then = time;
      shown.current += (to - shown.current) * (1 - Math.exp(-passed / COUNT_TAU));
      if (Math.abs(to - shown.current) < 0.5 / 10 ** cents) shown.current = to;
      if (figure.current) figure.current.textContent = shown.current.toFixed(cents);
      frame.current = shown.current === to ? 0 : requestAnimationFrame(tick);
    };
    cancelAnimationFrame(frame.current);
    tick(then);
  };

  useSlide(root, (at) => {
    let next: number | "all" | null = at === "keys" ? "all" : null;
    if (at && at !== "keys") {
      const blocks = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-hui-block]") ?? []);
      for (const block of blocks) {
        // The cell it stands in, which does not move when the block does.
        const box = (block.parentElement ?? block).getBoundingClientRect();
        const x = (at.x - box.left) / box.width - 0.5;
        const y = (at.y - box.top) / box.height - 0.5;
        if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) continue;
        const index = Number(block.dataset.huiBlock);
        next = index;
        const { open: before, shut } = was.current;
        if (before === index || before === "all" || performance.now() - (shut.get(index) ?? -RELEASE_MS) < RELEASE_MS) break;
        const turn = Math.abs(x) > Math.abs(y) ? `rotateY(${x < 0 ? 180 : -180}deg)` : `rotateX(${y < 0 ? -180 : 180}deg)`;
        block.style.setProperty("--hui-turn", turn);
        break;
      }
    }
    const { open: before, shut } = was.current;
    if (next === before) return;
    bills.forEach((_, index) => {
      if (before === "all" || before === index) shut.set(index, performance.now());
    });
    was.current.open = next;
    setOpen(next);
    count(typeof next === "number" ? (bills[next]?.amount ?? total) : total);
  });

  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const one = typeof open === "number" ? bills[open] : undefined;
  const weeks = Math.ceil((startsOn + days) / 7);
  const side = "absolute inset-0 grid place-items-center rounded-[28%] backface-hidden motion-reduce:[transition:opacity_140ms_ease,visibility_140ms]";

  return (
    <div
      {...props}
      ref={root}
      className={["relative [-webkit-tap-highlight-color:transparent]", className].filter(Boolean).join(" ")}
      style={{ touchAction: "pan-y pinch-zoom", ...props.style }}
    >
      <span className="sr-only">
        {month}: {currency}
        {total.toFixed(cents)}.{" "}
        {bills.map(({ name, date, amount }) => `${name}, ${month} ${date}: ${currency}${amount.toFixed(cents)}. `)}
      </span>
      <div aria-hidden="true">
        {/* It stands in the days before the 1st, which a month has room for. */}
        <span className="absolute z-10 block whitespace-nowrap">
          <span className={["block tabular-nums", figureClassName].filter(Boolean).join(" ")}>
            <span className="mr-[0.06em] align-[0.5em] text-[0.5em] tracking-normal opacity-60">{currency}</span>
            <span ref={figure}>{total.toFixed(cents)}</span>
          </span>
          <span
            key={open === null || open === "all" ? "all" : open}
            className={[
              "block [transition:opacity_160ms_ease,transform_200ms_cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-safe:starting:[transform:translateY(4px)]",
              summaryClassName,
            ].join(" ")}
          >
            {one ? `${one.name}, ${month} ${one.date}` : summary}
          </span>
        </span>
        <span className="grid grid-cols-7">
          <span
            className={["text-center", monthClassName].filter(Boolean).join(" ")}
            style={{ gridColumnStart: startsOn + 1 }}
          >
            {month}
          </span>
        </span>
        {Array.from({ length: weeks }, (_, week) => (
          <span key={week} className="grid grid-cols-7">
            {Array.from({ length: 7 }, (_, weekday) => {
              const date = week * 7 + weekday - startsOn + 1;
              if (date < 1 || date > days) return <span key={weekday} />;
              const index = bills.findIndex((bill) => bill.date === date);
              const bill = bills[index];
              const on = open === "all" || (index >= 0 && open === index);
              const late = open === "all" ? index * 60 : 0;
              return (
                <span
                  key={weekday}
                  className={`relative grid aspect-square place-items-center border-t ${ruleClassName}`}
                >
                  {!bill && (
                    <span
                      className={`[transition:opacity_240ms_ease] ${one ? "opacity-25" : weekday > 4 ? "opacity-65" : ""}`}
                    >
                      {date}
                    </span>
                  )}
                  {bill && (
                    <span
                      data-hui-block={index}
                      className={[
                        "absolute inset-[1px] block perspective-[260px] motion-reduce:![transform:none]",
                        on
                          ? "z-10 [transition:transform_240ms_cubic-bezier(0.34,1.4,0.64,1),opacity_140ms_ease]"
                          : "[transition:transform_420ms_cubic-bezier(0.34,1.4,0.64,1),opacity_240ms_ease]",
                        one && !on ? "opacity-35" : "",
                      ].join(" ")}
                      style={{
                        transform: on ? `scale(${open === "all" ? 1 : 1.32})` : `rotate(${LIES[index % LIES.length]}deg)`,
                        transitionDelay: `${late}ms`,
                      }}
                    >
                      <span
                        className={[
                          "absolute inset-0 block transform-3d motion-reduce:![transform:none]",
                          on
                            ? "[transform:var(--hui-turn,rotateY(180deg))] [transition:transform_260ms_cubic-bezier(0.34,1.4,0.64,1)]"
                            : "[transition:transform_420ms_cubic-bezier(0.23,1,0.32,1)]",
                        ].join(" ")}
                        style={{ transitionDelay: `${late}ms` }}
                      >
                        <span className={[side, "tabular-nums", on ? "motion-reduce:opacity-0" : "", blockClassName].join(" ")}>
                          <span>
                            <span className="mr-px text-[0.92em] opacity-65">{currency}</span>
                            {bill.amount.toFixed(cents)}
                          </span>
                        </span>
                        <span
                          className={[
                            side,
                            "overflow-hidden [transform:var(--hui-turn,rotateY(180deg))] motion-reduce:[transform:none]",
                            // Not there at all once it has turned away: Safari's picture of a
                            // link that is held shows both sides at once.
                            on ? "" : "invisible [transition:visibility_420ms] motion-reduce:opacity-0",
                            bill.className ?? "bg-neutral-500 text-white",
                          ].join(" ")}
                        >
                          <span className="block w-[62%]">{bill.icon}</span>
                        </span>
                      </span>
                    </span>
                  )}
                </span>
              );
            })}
          </span>
        ))}
      </div>
    </div>
  );
}
