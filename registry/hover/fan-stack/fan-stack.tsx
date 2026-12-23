"use client";

import * as React from "react";

type FanStackProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the stack is the link, so its own focus opens it.
   * As a `div`, something focusable inside opens it for keyboard users.
   */
  as?: "div" | "a";
  /** Angle between one print and the next when open, in degrees. */
  angle?: number;
  /** Distance between one print and the next when open, as a percentage of its width. */
  spread?: number;
  /** Classes for every print: radius, border, shadow. */
  cardClassName?: string;
};

/** How long the fan takes to close, and so how long until it counts as closed. */
const CLOSE_MS = 420;
/** Between one print and the next when the stack is dealt by scrolling to it. */
const SCROLL_DEAL_MS = 60;
/** How much of the stack should be on screen before it is dealt. */
const IN_VIEW = 0.6;
/** One that stops short of that, being too tall or clipped, is dealt this long after it stops. */
const IN_VIEW_WAIT_MS = 500;
const FULL_MOTION =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Technique (G5, G12, G14).
 *
 * The root holds two variables: `--hui-open`, which CSS sets on hover and focus, and
 * `--hui-side`, which the pointer sets once on the way in. Each print works out its own
 * place from those and its position in the stack. No work is done per pointer move.
 *
 * Side is multiplied by open, so while the stack is closed changing sides moves nothing.
 * Where it rests half open the side is never written, since there it would show.
 *
 * The deal is a delay per print, and only when opening from closed. Anywhere else it would
 * hold a half-open fan still for a moment, so closing has none, and `--hui-rest` drops to 0
 * until the stack has finished closing, which takes it out of a quick return as well.
 *
 * G8: closed, the stack still shows the edges of every print. Where there is no hover it
 * rests half open instead, since a phone has no way to open it, and it is dealt into that
 * the first time it is scrolled to. A stack already on screen when the page loads is left
 * open: closing it in front of someone only to open it again would read as a fault.
 *
 * The open fan is wider than the component's box, which is one print in size. Leave room.
 */
export function FanStack({
  as = "div",
  angle = 9,
  spread = 26,
  cardClassName = "rounded-lg",
  className,
  children,
  ...props
}: FanStackProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const prints = React.Children.toArray(children);
  const closing = React.useRef<number | undefined>(undefined);

  const root = React.useRef<HTMLAnchorElement>(null);
  /** Deals a stack that is waiting to be scrolled to. Null when none is. */
  const dealNow = React.useRef<(() => void) | null>(null);

  React.useEffect(() => () => window.clearTimeout(closing.current), []);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const depth = el.children.length - 1;
    let fallback: number | undefined;
    let dealt: number | undefined;
    const deal = () => {
      dealNow.current = null;
      window.clearTimeout(fallback);
      observer.disconnect();
      el.style.setProperty("--hui-deal", `${SCROLL_DEAL_MS}ms`);
      el.style.removeProperty("--hui-open");
      dealt = window.setTimeout(
        () => el.style.removeProperty("--hui-deal"),
        CLOSE_MS + depth * SCROLL_DEAL_MS,
      );
    };
    const observer = new IntersectionObserver(
      (entries) => {
        // Several can arrive at once on a busy page. Only the newest is still true.
        const entry = entries[entries.length - 1];
        if (!dealNow.current) {
          // Any of it already showing: leave it as it is.
          if (entry.isIntersecting) return observer.disconnect();
          dealNow.current = deal;
          el.style.setProperty("--hui-open", "0");
        } else if (entry.intersectionRatio >= IN_VIEW) {
          deal();
        } else {
          // Started again at each step, so it only runs out once the stack stops moving, and
          // not at all if the stack has gone past.
          window.clearTimeout(fallback);
          if (entry.isIntersecting) fallback = window.setTimeout(deal, IN_VIEW_WAIT_MS);
        }
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, IN_VIEW] },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      dealNow.current = null;
      window.clearTimeout(fallback);
      window.clearTimeout(dealt);
      el.style.removeProperty("--hui-open");
      el.style.removeProperty("--hui-deal");
    };
  }, []);

  const open = () => window.clearTimeout(closing.current);
  const close = (el: HTMLElement) => {
    window.clearTimeout(closing.current);
    el.style.setProperty("--hui-rest", "0");
    closing.current = window.setTimeout(
      () => el.style.setProperty("--hui-rest", "1"),
      CLOSE_MS + 30,
    );
  };

  return (
    <Tag
      {...props}
      ref={root}
      onPointerEnter={(event) => {
        props.onPointerEnter?.(event);
        open();
        const el = event.currentTarget;
        // G7 and G10: only where the stack rests closed. And a fan the keyboard already has
        // open stays the way it is.
        if (event.pointerType === "touch" || !window.matchMedia(FULL_MOTION).matches) return;
        if (el.matches(":focus-visible, :has(:focus-visible)")) return;
        const box = el.getBoundingClientRect();
        el.style.setProperty("--hui-side", event.clientX < box.left + box.width / 2 ? "1" : "-1");
      }}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event);
        close(event.currentTarget);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        open();
        // The closed state it waits in is written inline, which no focus rule can outrank.
        dealNow.current?.();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        close(event.currentTarget);
      }}
      className={[
        "group/fan block",
        // Closed, and the timing for closing: G3's release band on the spring.
        "[--hui-open:0] [--hui-lit:0] [--hui-deal:0ms] [--hui-duration:420ms] [--hui-ease:cubic-bezier(0.34,1.4,0.64,1)]",
        // G7: hover carries (hover: hover) and pointer-fine the rest, so on a phone or tablet
        // a tap cannot latch it open.
        "motion-safe:pointer-fine:hover:[--hui-open:1] pointer-fine:hover:[--hui-lit:1] pointer-fine:hover:[--hui-deal:calc(var(--hui-rest)*30ms)] pointer-fine:hover:[--hui-duration:260ms] pointer-fine:hover:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        // G9: the same arrival for the keyboard, from the root or from anything inside it.
        // Doubled so it outranks the half-open rest below on a tablet with a keyboard (G16).
        "motion-safe:focus-visible:[&&]:[--hui-open:1] focus-visible:[--hui-lit:1] focus-visible:[--hui-deal:calc(var(--hui-rest)*30ms)] focus-visible:[--hui-duration:260ms] focus-visible:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        "motion-safe:has-[:focus-visible]:[&&]:[--hui-open:1] has-[:focus-visible]:[--hui-lit:1] has-[:focus-visible]:[--hui-deal:calc(var(--hui-rest)*30ms)] has-[:focus-visible]:[--hui-duration:260ms] has-[:focus-visible]:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        // G8 and G10: half open where there is no hover, or where movement is declined.
        // Doubled so these outrank the resting value, since a media query adds nothing (G16).
        "[@media_not_all_and_(hover:hover)_and_(pointer:fine)]:[&&]:[--hui-open:0.5]",
        "motion-reduce:[&&]:[--hui-open:0.5]",
        // The ring goes on the front print, because the others cover this box.
        "focus-visible:outline-none",
        // G11: only when the stack is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--hui-side": 1,
          "--hui-rest": 1,
          ...props.style,
          // Pinned after the consumer's style: the prints are stacked inside this box.
          position: "relative",
          isolation: "isolate",
        } as React.CSSProperties
      }
    >
      {prints.map((print, i) => {
        // Where this print sits in the fan, from the front one at -n/2 to the back at +n/2.
        const place = i - (prints.length - 1) / 2;
        return (
          <span
            key={i}
            className={[
              "absolute inset-0 block overflow-hidden *:size-full *:object-cover",
              // Closed, each print is turned a little more than the one above it, so the
              // stack has edges. Open, it takes its place in the fan.
              "[transform:translateX(calc(var(--hui-place)*var(--hui-side)*var(--hui-open)*var(--hui-spread)))_rotate(calc(var(--hui-place)*var(--hui-side)*var(--hui-open)*var(--hui-angle)+var(--hui-tilt)*(1-var(--hui-open))))]",
              // The lower prints are in the shade of the ones above, and come out of it.
              // Colour rather than movement, so it is also what reduced motion keeps (G10).
              "[filter:brightness(calc(1-var(--hui-depth)*0.09*(1-var(--hui-lit))))]",
              "motion-reduce:[transition:filter_200ms_ease]",
              "motion-safe:[transition:transform_var(--hui-duration)_var(--hui-ease)_calc(var(--hui-depth)*var(--hui-deal)),filter_var(--hui-duration)_ease]",
              i === 0 ? "group-focus-visible/fan:ring-2" : "",
              // Focus inside a print: the print is ringed, because it clips its content's own
              // ring, and comes to the front so the others do not cover it.
              "[z-index:var(--hui-z)] has-[:focus-visible]:[z-index:99] has-[:focus-visible]:ring-2",
              cardClassName,
            ].join(" ")}
            style={
              {
                "--hui-place": place,
                "--hui-depth": i,
                "--hui-tilt": `${i === 0 ? 0 : (i % 2 ? 1 : -1) * (1.5 + i)}deg`,
                "--hui-angle": `${angle}deg`,
                "--hui-spread": `${spread}%`,
                "--hui-z": prints.length - i,
                // The hinge is below the prints, where the hand holding them would be.
                transformOrigin: "50% 120%",
              } as React.CSSProperties
            }
          >
            {print}
          </span>
        );
      })}
    </Tag>
  );
}
