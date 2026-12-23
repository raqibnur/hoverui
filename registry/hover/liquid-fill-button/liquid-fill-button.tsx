"use client";

import * as React from "react";

type LiquidFillButtonProps = React.ComponentPropsWithoutRef<"button"> & {
  /**
   * Colour that floods in on hover. Defaults to the foreground token so it works on any
   * background without a prop. Pass any valid CSS colour value.
   */
  fillColor?: string;
  /**
   * Text colour when the fill is fully visible. Defaults to the background token.
   */
  fillTextColor?: string;
};

/**
 * Enter: fast enough to feel caused by the cursor, not a canned animation (G3).
 * The fill is the action; it gets the snappiest enter curve (G2: --ease-out).
 */
const ENTER_DURATION = "220ms";
const ENTER_EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/**
 * Leave: slow, with a slight overshoot — the liquid feels like it has surface tension
 * and pulls back reluctantly. This is where the personality lives (G3, G4).
 */
const LEAVE_DURATION = "420ms";
/**
 * How long a finger has to stay before the button answers. Every scroll that starts on it
 * begins as a press, and without this each one would flash it.
 */
const PRESS_WAIT_MS = 70;
const LEAVE_EASE = "cubic-bezier(0.34, 1.4, 0.64, 1)";

/**
 * Technique (G12, G15):
 * A full-size fill <span> sits inside the button, behind the label. Its background is
 * the fill colour. The reveal is driven by clip-path: circle(<r> at <x> <y>), where
 * --fill-x and --fill-y are the entry pixel expressed as % of the button box (set once
 * on pointer enter). clip-path is compositor-only (G12). The origin of the circle is
 * the exact entry pixel — circle(r at 0% 50%) floods from the left edge, circle(r at
 * 100% 50%) from the right edge, with no percentage-to-position inversion (G15).
 *
 * Radius % is resolved by CSS against sqrt((w²+h²)/2) (the RMS diagonal). A radius of
 * 150% therefore clears the full rectangle from any corner-anchored origin.
 *
 * G6: resting radius is 0. A flood starts at the point of contact, so growing from a point is
 * its honest beginning. The 2% this used to rest at showed as a speck on the finished button,
 * and on touch the speck stayed wherever the finger had lifted.
 */
const FILL_RADIUS_REST = "0%";
const FILL_RADIUS_FULL = "150%";

/** G10 for the touch path, which cannot use the query below: a finger never matches it. */
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * G7's single query, subscribed rather than copied into state by an effect.
 *
 * The previous shape read the query in an effect body and called setState with the
 * result, which React 19 rejects (react-hooks/set-state-in-effect) and which rendered the
 * component twice on every mount: once inert, then again armed. useSyncExternalStore
 * subscribes to the same MediaQueryList with no intermediate render.
 *
 * These live at module scope because useSyncExternalStore compares the subscribe function
 * by identity — declared inside the component they would be new on every render and
 * resubscribe in a loop.
 */
const CAPABLE_QUERY =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const subscribeCapable = (onStoreChange: () => void) => {
  const mq = window.matchMedia(CAPABLE_QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
};

const getCapable = () => window.matchMedia(CAPABLE_QUERY).matches;

// Inert on the server — there is no cursor there. This must equal the client's
// pre-hydration value or the first paint is a hydration mismatch, and false was already
// what useState was seeded with.
const getCapableServer = () => false;

export function LiquidFillButton({
  fillColor = "currentColor",
  fillTextColor,
  className,
  children,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...props
}: LiquidFillButtonProps) {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const fillRef = React.useRef<HTMLSpanElement>(null);
  const labelRef = React.useRef<HTMLSpanElement>(null);
  /** Whether a cursor is holding the fill, which a passing touch must not drain either. */
  const hovering = React.useRef(false);
  /** Whether keyboard focus is holding the fill, which a passing touch must not drain. */
  const focused = React.useRef(false);
  /** The next step of a touch: the wait before the fill, or the hold before the retreat. */
  const step = React.useRef<number | undefined>(undefined);
  /** Where a press landed, and when it began to fill. 0 while it is still waiting. */
  const press = React.useRef<{ x: number; y: number; filledAt: number } | null>(null);

  React.useEffect(() => () => window.clearTimeout(step.current), []);

  /**
   * Gate: only arm pointer handlers for real cursors, and never under reduced motion
   * (G7). Changes arrive at human frequency, so a re-render on each one is acceptable
   * (G14). When capable is false under a cursor (reduced motion), the fill still appears
   * but snaps without animation, preserving meaning (G10). Touch has its own path below.
   *
   * Subscribed rather than copied into state by an effect — see the note on the module
   * constants above.
   */
  const capable = React.useSyncExternalStore(
    subscribeCapable,
    getCapable,
    getCapableServer,
  );

  /**
   * Write clip-path vars and transition directly onto the fill span (G14).
   * The button element never receives an inline transition, so Tailwind active:
   * and focus-visible: variants on the button always win (G16, G11).
   */
  const applyFill = (
    fill: HTMLSpanElement,
    label: HTMLSpanElement | null,
    opts: {
      x: string;
      y: string;
      radius: string;
      transitionDuration: string;
      transitionEase: string;
      animated: boolean;
    },
  ) => {
    // G15: the origin may only move while that cannot be seen, which is when nothing is
    // showing or when the circle covers the button from any origin (its far corner is 141.4%
    // away). It is moved with the transition off and a reflow after, so it never slides.
    //
    // Part-way, the origin stays and only the radius is retargeted, from wherever it has got
    // to (G5). A second tap mid-retreat, or a scroll that cancels a fill, then turns round
    // instead of jumping.
    const live = parseFloat(getComputedStyle(fill).clipPath.replace("circle(", "")) || 0;
    if (!opts.animated || live < 1 || live > 142) {
      fill.style.removeProperty("transition");
      fill.style.setProperty("--fill-radius", `${live}%`);
      // Set on the button so they cascade into the fill span.
      buttonRef.current?.style.setProperty("--fill-x", opts.x);
      buttonRef.current?.style.setProperty("--fill-y", opts.y);
      void fill.offsetWidth;
    }
    if (opts.animated) {
      fill.style.setProperty(
        "transition",
        `clip-path ${opts.transitionDuration} ${opts.transitionEase}`,
      );
    }
    // Reduced-motion path: transition stays removed — fill snaps instantly.
    // The colour transition on the label is kept (movement removed, meaning stays — G10).

    fill.style.setProperty("--fill-radius", opts.radius);

    if (label && fillTextColor) {
      if (opts.animated) {
        label.style.setProperty(
          "transition",
          `color ${opts.transitionDuration} ease`,
        );
      } else {
        // Reduced motion keeps a colour transition so meaning is never absent (G10).
        label.style.setProperty("transition", "color 200ms ease");
      }
      if (opts.radius === FILL_RADIUS_FULL) {
        label.style.setProperty("color", fillTextColor);
      } else {
        label.style.removeProperty("color");
      }
    }
  };

  /**
   * A point on screen as % of the button. Kept inside it, because a finger can lift anywhere
   * and the full circle only just covers the button from its corners.
   */
  const pointAt = (clientX: number, clientY: number) => {
    const box = buttonRef.current?.getBoundingClientRect();
    if (!box) return { x: "50%", y: "50%" };
    const share = (at: number, size: number) =>
      `${Math.min(100, Math.max(0, (at / size) * 100)).toFixed(2)}%`;
    return { x: share(clientX - box.left, box.width), y: share(clientY - box.top, box.height) };
  };

  /**
   * On pointer enter: record where the cursor crossed the button edge as % of the
   * button's own bounding box. These become the clip-path origin, so the circle provably
   * originates at the entry pixel (G15). Left-edge entry → --fill-x ≈ 0% → circle
   * anchored at left → fills from left. Right-edge entry → --fill-x ≈ 100% → fills from
   * right. No background-position inversion, no coordinate system mismatch.
   *
   * Under reduced motion (capable = false): jump to filled state with no animation.
   * Movement is removed; colour change is kept so meaning survives (G10).
   *
   * Part-way through a fill or a retreat the origin stays where it was; see applyFill.
   */
  const enter = (e: React.PointerEvent<HTMLButtonElement>) => {
    // A finger fires this too. Its fill comes from the press handlers below.
    if (e.pointerType === "touch") return;
    hovering.current = true;
    const fill = fillRef.current;
    if (!fill) return;
    applyFill(fill, labelRef.current, {
      ...pointAt(e.clientX, e.clientY),
      radius: FILL_RADIUS_FULL,
      transitionDuration: ENTER_DURATION,
      transitionEase: ENTER_EASE,
      // G7/G10: no clip-path animation under reduced motion; fill still appears.
      animated: capable,
    });
  };

  /**
   * On pointer leave: record the exit point and retract the circle toward it.
   * Setting the origin to the exit point makes the collapse directionally honest — the
   * flood retreats toward where the cursor left (G15).
   *
   * Part-way through a fill or a retreat the origin stays where it was; see applyFill.
   */
  const leave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "touch") return;
    hovering.current = false;
    const fill = fillRef.current;
    if (!fill) return;
    if (capable) {
      applyFill(fill, labelRef.current, {
        ...pointAt(e.clientX, e.clientY),
        radius: FILL_RADIUS_REST,
        transitionDuration: LEAVE_DURATION,
        transitionEase: LEAVE_EASE,
        animated: true,
      });
    } else {
      // Reduced motion: collapse immediately, no animation (G10).
      applyFill(fill, labelRef.current, {
        x: "50%",
        y: "50%",
        radius: FILL_RADIUS_REST,
        transitionDuration: LEAVE_DURATION,
        transitionEase: LEAVE_EASE,
        animated: false,
      });
    }
  };

  /**
   * G8 — a finger has no hover, so on touch the press is the effect: the fill grows from
   * where the finger lands and retreats to where it lifts. A quick tap still gets the whole
   * fill. A scroll cancels it.
   */
  const touchFill = (x: number, y: number, filled: boolean) => {
    const fill = fillRef.current;
    if (!fill) return;
    applyFill(fill, labelRef.current, {
      ...pointAt(x, y),
      radius: filled ? FILL_RADIUS_FULL : FILL_RADIUS_REST,
      transitionDuration: filled ? ENTER_DURATION : LEAVE_DURATION,
      transitionEase: filled ? ENTER_EASE : LEAVE_EASE,
      animated: !window.matchMedia(REDUCED_QUERY).matches,
    });
  };

  const startPress = () => {
    if (!press.current) return;
    press.current.filledAt = performance.now();
    touchFill(press.current.x, press.current.y, true);
  };

  const endPress = (e: React.PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    if (!e.isPrimary || !press.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still fills. A
    // scroll was not one.
    if (!press.current.filledAt && !cancelled) startPress();
    const { x, y, filledAt } = press.current;
    press.current = null;
    // A cancel carries no position, so that one goes back to where it began. It also ends
    // at once, and does so even if this touch never filled: a tap just before may have.
    const to = cancelled ? { x, y } : { x: e.clientX, y: e.clientY };
    const retreat = () => {
      if (!focused.current && !hovering.current) touchFill(to.x, to.y, false);
    };
    if (cancelled) return retreat();
    const left = parseFloat(ENTER_DURATION) - (performance.now() - filledAt);
    step.current = window.setTimeout(retreat, Math.max(0, left));
  };

  /**
   * G9 — Keyboard arrival state.
   * A keyboard user has no cursor position, so the fill appears centred and fully
   * covering — the same visual result a mouse user sees, without directional tracking.
   * Written via style.setProperty (G14). A click or a tap focuses the button too, and
   * must not latch the fill on, so only :focus-visible counts.
   * Animation is omitted on focus: keyboard users do not watch an approach, so the
   * animated entry adds no meaning and could be distracting.
   */
  const onFocus = () => {
    const fill = fillRef.current;
    const btn = buttonRef.current;
    if (!fill || !btn || !btn.matches(":focus-visible")) return;
    focused.current = true;

    // Centre the origin; radius grows to full coverage (G9).
    btn.style.setProperty("--fill-x", "50%");
    btn.style.setProperty("--fill-y", "50%");
    // No transition on focus — fill appears instantly (keyboard users expect no animation).
    fill.style.removeProperty("transition");
    fill.style.setProperty("--fill-radius", FILL_RADIUS_FULL);

    const label = labelRef.current;
    if (label && fillTextColor) {
      label.style.removeProperty("transition");
      label.style.setProperty("color", fillTextColor);
    }
  };

  /**
   * G9 continued — collapse the fill when keyboard focus leaves.
   */
  const onBlur = () => {
    const fill = fillRef.current;
    if (!fill || !focused.current) return;
    focused.current = false;

    fill.style.removeProperty("transition");
    fill.style.setProperty("--fill-radius", FILL_RADIUS_REST);

    const label = labelRef.current;
    if (label && fillTextColor) {
      label.style.removeProperty("transition");
      label.style.removeProperty("color");
    }
  };

  return (
    <button
      ref={buttonRef}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (e.pointerType !== "touch" || !e.isPrimary) return;
        window.clearTimeout(step.current);
        press.current = { x: e.clientX, y: e.clientY, filledAt: 0 };
        step.current = window.setTimeout(startPress, PRESS_WAIT_MS);
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        endPress(e, false);
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        endPress(e, true);
      }}
      onFocus={onFocus}
      onBlur={onBlur}
      style={
        {
          "--fill-x": "50%",
          "--fill-y": "50%",
          position: "relative",
          isolation: "isolate",
          overflow: "hidden",
          /**
           * NO inline transition on the button element. Keeping the button's inline
           * style transition-free means the Tailwind active:[transition:...] class is
           * never overridden by a higher-specificity inline rule, so the press
           * animates at the correct 140ms curve (G11, G16).
           */
        } as React.CSSProperties
      }
      className={[
        // Base layout
        "inline-flex items-center justify-center",
        // The fill is the answer to a tap, so the browser's own flash is not needed.
        "[-webkit-tap-highlight-color:transparent]",
        // Press feedback: compositor-only scale (G11, G12).
        // Written as an arbitrary transform, not the `scale-*` shorthand: in Tailwind v4
        // that utility emits the standalone `scale` property, which neither transition
        // below names, so it would make both rules dead code and snap the press at 0ms.
        // (Spelling the class out literally here would also make Tailwind emit it.)
        // Base transition handles the spring-back when :active ends (G4, G3).
        // active:[transition:...] overrides it during the press (active: adds specificity).
        // G16: these two rules touch the same property (transform); active: wins because
        // :active pseudo-class adds one selector component over the bare utility.
        "[transition:transform_420ms_cubic-bezier(0.34,1.4,0.64,1)]",
        "active:[transform:scale(0.97)]",
        "active:[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)]",
        /**
         * G9 — :focus-visible ring. The filled state is applied via onFocus/onBlur
         * handlers (JS-driven, same as pointer handlers), so only the ring is needed
         * here. G16: focus-visible: and active: touch different properties (ring vs
         * transform), so they never compete. The base [transition:transform...] class and
         * active:[transition:transform...] class both target transform; focus-visible
         * targets outline/ring — three separate properties, zero conflicts.
         */
        // G9: ring-offset-2 draws the ring outside the flooded surface so it stays
        // visible over the fill regardless of fillColor. ring-current picks up the
        // button's text colour which is the inverse of the fill, providing contrast.
        // With offset the ring renders against the page background, never dark-on-dark.
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {/*
       * Fill layer: absolutely positioned, full-size, z-index below the label.
       * Background is the fill colour. clip-path grows from the entry
       * pixel to a 150% circle covering the whole button (G6, G12, G15).
       *
       * The fill is NOT the button's background-image. It is a child element behind the
       * label. This means any consumer bg-* class on the button sets the button's own
       * background-color, which shows through wherever clip-path leaves the fill layer
       * absent — robustness: fill works above any consumer background (G8 resting state
       * shows the button's own background colour).
       *
       * Transition is written by applyFill() via style.setProperty() (G14). It is never
       * set here as a Tailwind class so it cannot conflict with the button element's
       * active:[transition:transform...] — different elements, different transition lists.
       */}
      <span
        ref={fillRef}
        aria-hidden="true"
        style={
          {
            "--fill-radius": FILL_RADIUS_REST,
            position: "absolute",
            inset: 0,
            background: fillColor,
            // clip-path is compositor-only (G12). Radius starts at a point (G6, above).
            // Origin reads --fill-x / --fill-y inherited from the button element (G15).
            clipPath:
              "circle(var(--fill-radius) at var(--fill-x) var(--fill-y))",
            // z-index: -1 would put it below the button's own background-color layer if
            // background-color is set; 0 sits above background-color but below the label
            // (which has position:relative and therefore its own stacking context above
            // non-positioned elements). Using isolation:isolate on the button and
            // position:relative on the label is sufficient — no z-index juggling needed.
            zIndex: 0,
            pointerEvents: "none",
          } as React.CSSProperties
        }
      />
      {/*
       * Label: position:relative creates a stacking context above the fill span (z:0),
       * so the text always sits on top of the flood. Colour transition uses plain ease
       * per the G2 note ("Colour and opacity: plain ease is fine"). The transition is
       * overridden per-event by applyFill() via style.setProperty() (G14).
       */}
      <span
        ref={labelRef}
        style={
          {
            position: "relative",
            zIndex: 1,
            pointerEvents: "none",
          } as React.CSSProperties
        }
      >
        {children}
      </span>
    </button>
  );
}
