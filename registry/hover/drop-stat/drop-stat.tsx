"use client";

import * as React from "react";

type DropStatProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /** The figure: a whole number. */
  value: number;
  /** The figures that fall past before it, first to last. No longer than it is. */
  passing?: readonly number[];
  /** Classes for the row of digits. Its font size is what makes them big. */
  digitsClassName?: string;
  /** Classes for the light on the floor. It flares when a digit lands on it. */
  floorClassName?: string;
  /** What the figure is about. It stays where it is, and the digits fall in front of it. */
  children?: React.ReactNode;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";
/** On touch: how long the figure is left to be read before it drops. */
const SEEN_WAIT_MS = 500;

/** Everything below is in heights of a digit, so it falls the same way at any size. */
const GRAVITY = 27;
/** How fast it leaves the floor again, as a share of how fast it hit. */
const BOUNCE = 0.4;
/** Slower than this and it stays down. */
const STAYS_DOWN = 0.75;
/** When each figure starts to fall, in seconds, and how far each digit is behind the last. */
const FIRST_S = 0.04;
const EVERY_S = 0.15;
const BEHIND_S = 0.075;

/** How bright the floor is when nothing is landing on it. */
const REST_LIGHT = 0.7;

/** The same number for the same place every time, so the server and the browser agree. */
const chance = (a: number, b = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
/** How a digit lies in the end, in degrees. All but the last lean on the one beside them. */
const leanOf = (place: number, count: number) =>
  place === count - 1 ? -2.5 : 11 + chance(place, count) * 7;

/**
 * It stands on one bottom corner or the other, whichever way it leans, and at 0 on both. So its
 * lowest point is always exactly `up` heights over the floor, and it rocks like a thing would.
 */
const pose = (up: number, lean: number) => ({
  transform: `translate3d(${(-Math.sin((lean * Math.PI) / 180) * 42).toFixed(2)}%, ${(-up * 100).toFixed(2)}%, 0) rotate(${lean.toFixed(2)}deg)`,
  transformOrigin: lean > 0 ? "78% 100%" : "22% 100%",
});

type Body = {
  el: HTMLElement;
  /** Seconds before it starts to fall. */
  wait: number;
  up: number;
  speed: number;
  lean: number;
  turn: number;
  /** Where it settles, or null when it falls through the floor and is gone. */
  settle: number | null;
  seed: number;
};

/**
 * Technique (G4, G5, G12).
 *
 * On hover the floor lets go. The figure falls through it, a few others fall past, and then the
 * figure itself comes down from the top, bounces, rocks on its corners and comes to rest leaning
 * on its neighbour. That is gravity and a few shrinking bounces worked out in script, and every frame of it
 * is a transform.
 *
 * It is a passage and not a change of state, so it is longer than G3's bands (it is named there):
 * about two seconds, and it answers at once. Leaving does not stop it, because a digit cannot stop in the air. It
 * always ends on the figure.
 *
 * G8: with no cursor it drops once, soon after it is scrolled to. G9: focus on it, or on the link
 * or button around it, does what hover does. G10: under reduced motion the figure stays where it
 * is and only the light on the floor comes up. Screen readers get the figure and nothing else.
 */
export function DropStat({
  value,
  passing,
  digitsClassName,
  floorClassName,
  className,
  children,
  ...props
}: DropStatProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const floor = React.useRef<HTMLSpanElement>(null);
  const figure = Math.max(0, Math.round(value));
  const digits = Array.from(String(figure));
  const falls = [figure, ...(passing ?? [figure * 0.38, figure * 0.72])].map((each) =>
    String(Math.max(0, Math.round(each)))
      .padStart(digits.length, "0")
      .slice(-digits.length),
  );

  React.useEffect(() => {
    const el = root.current;
    const light = floor.current;
    if (!el || !light) return;
    const host = el.closest<HTMLElement>("a,button,[role=button],summary") ?? el;
    const fine = window.matchMedia(FINE_POINTER);
    const reduced = window.matchMedia(REDUCED);
    let hovering = false;
    let focused = false;
    let on = false;
    let seen = false;
    let step: number | undefined;
    let frame = 0;
    let round = 0;

    /** Every digit where it is at rest. The one that landed hands over to the one that is there. */
    const settle = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const digit of el.querySelectorAll<HTMLElement>("[data-hui-fall]"))
        Object.assign(
          digit.style,
          digit.dataset.huiFall === "0" ? pose(0, leanOf(Number(digit.dataset.huiPlace), digits.length)) : pose(20, 0),
        );
      light.style.removeProperty("opacity");
    };
    const drop = () => {
      if (frame || reduced.matches) return;
      const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-hui-fall]"));
      const tall = rows[0]?.offsetHeight;
      if (!tall) return;
      /** From the floor to well above the top. */
      const top = el.clientHeight / tall + 0.35;
      round += 1;
      const count = digits.length;
      const bodies: Body[] = rows.map((digit) => {
        const place = Number(digit.dataset.huiPlace);
        const fall = Number(digit.dataset.huiFall);
        const seed = place * 7 + fall * 3 + round * 13;
        const rest = leanOf(place, count);
        const last = fall === falls.length;
        return {
          el: digit,
          // The first one is already there, and falls out from where it lies.
          wait: (fall ? FIRST_S + fall * EVERY_S : 0) + place * BEHIND_S,
          up: fall ? top : 0,
          speed: fall ? -2.4 : 0,
          lean: fall ? (chance(seed) - 0.5) * 34 : rest,
          turn: (chance(seed, 1) - 0.5) * (last ? 70 : 90),
          settle: last ? rest : null,
          seed,
        };
      });
      let flare = 0;
      let then = performance.now();

      const advance = (seconds: number) => {
        for (const body of bodies) {
          if (body.wait > 0) {
            body.wait -= seconds;
            continue;
          }
          const down = body.up <= 0 && body.speed === 0 && body.settle !== null;
          if (!down) {
            body.speed -= GRAVITY * seconds;
            body.up += body.speed * seconds;
          }
          if (body.settle !== null && body.up <= 0 && body.speed < 0) {
            const hit = -body.speed;
            body.up = 0;
            body.speed = hit > STAYS_DOWN ? hit * BOUNCE : 0;
            flare = Math.min(1, flare + hit * 0.085);
            // It lands on a corner, which throws it the other way.
            const side = body.lean > body.settle ? -1 : 1;
            body.turn = body.turn * 0.25 + side * hit * (4.5 + chance(body.seed, 2) * 3.5);
          }
          if (body.settle !== null && body.up < 0.05) {
            // On the floor it rocks, and lies down where it leans.
            body.turn += ((body.settle - body.lean) * 210 - body.turn * 11) * seconds;
          }
          body.lean = Math.max(-34, Math.min(34, body.lean + body.turn * seconds));
        }
        flare *= Math.exp(-seconds * 5.5);
      };

      const show = () => {
        for (const { el: digit, up, lean } of bodies) Object.assign(digit.style, pose(up, lean));
        light.style.opacity = (REST_LIGHT + flare * (1 - REST_LIGHT)).toFixed(3);
      };
      const tick = (now: number) => {
        // After a slow frame it carries on from there, and does not jump.
        const passed = Math.min(0.05, (now - then) / 1000);
        then = now;
        for (let left = passed; left > 0; left -= 1 / 240) advance(Math.min(left, 1 / 240));
        show();
        const still = bodies.every(
          ({ settle, up, speed, lean, turn }) =>
            (settle === null && up < -1.6) ||
            (settle !== null && up === 0 && speed === 0 && Math.abs(turn) < 1 && Math.abs(lean - settle) < 0.15),
        );
        if (still && flare < 0.01) return settle();
        frame = requestAnimationFrame(tick);
      };
      show();
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      const next = hovering || focused;
      if (next === on) return;
      on = next;
      el.toggleAttribute("data-hui-on", on);
      if (on) drop();
    };
    const enter = (event: PointerEvent) => {
      // G7: a finger does not hover. It gets the scroll below.
      if (event.pointerType === "touch" || !fine.matches) return;
      hovering = true;
      sync();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = false;
      sync();
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, and must not start it again.
      focused = event.target instanceof Element && event.target.matches(":focus-visible");
      sync();
    };
    const blur = () => {
      focused = false;
      sync();
    };
    const arrival = new IntersectionObserver(
      (entries) => {
        // Several can arrive at once on a busy page. Only the newest is still true.
        if (entries[entries.length - 1].intersectionRatio < 0.7) {
          window.clearTimeout(step);
          step = undefined;
          return;
        }
        step ??= window.setTimeout(() => {
          seen = true;
          arrival.disconnect();
          drop();
        }, SEEN_WAIT_MS);
      },
      { threshold: [0, 0.7] },
    );
    // Asked again whenever the answer changes: a tablet can be given a mouse, and lose it.
    const watch = () => {
      window.clearTimeout(step);
      step = undefined;
      arrival.disconnect();
      if (fine.matches) return;
      hovering = false;
      sync();
      if (!seen) arrival.observe(el);
    };

    // A new figure can come while the last one is still in the air.
    settle();
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", blur);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    fine.addEventListener("change", watch);
    watch();
    return () => {
      window.clearTimeout(step);
      cancelAnimationFrame(frame);
      arrival.disconnect();
      el.removeAttribute("data-hui-on");
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", blur);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
      fine.removeEventListener("change", watch);
    };
  }, [digits.length, falls.length, figure]);

  return (
    <div
      {...props}
      ref={root}
      className={["group/drop relative isolate overflow-hidden", className].filter(Boolean).join(" ")}
    >
      <span className="sr-only">{figure}</span>
      {children}
      <span
        aria-hidden="true"
        className={["absolute inset-x-0 bottom-0 flex justify-center tabular-nums", digitsClassName]
          .filter(Boolean)
          .join(" ")}
      >
        {digits.map((digit, place) => (
          <span key={place} className="relative block">
            {/* The one that lies there, those that fall past, and the one that lands. */}
            {[...falls, String(figure)].map((each, fall) => (
              <span
                key={fall}
                data-hui-fall={fall}
                data-hui-place={place}
                className={fall ? "absolute inset-0 block" : "block"}
                style={fall ? pose(20, 0) : pose(0, leanOf(place, digits.length))}
              >
                {fall ? each[place] : digit}
              </span>
            ))}
          </span>
        ))}
      </span>
      <span
        ref={floor}
        aria-hidden="true"
        className={[
          "pointer-events-none absolute inset-x-0 bottom-0 opacity-70",
          "motion-reduce:[transition:opacity_200ms_ease] motion-reduce:group-data-[hui-on]/drop:opacity-100",
          floorClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      />
    </div>
  );
}
