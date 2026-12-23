"use client";

import * as React from "react";

type BorderTraceButtonProps = React.ComponentPropsWithoutRef<"button"> & {
  /**
   * Colour of the travelling light and the low glow it hands off to. Defaults to
   * currentColor so it works on any background/text colour without a prop.
   */
  traceColor?: string;
};

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** The 600ms lap, and the glow all the way up behind it. */
const PRESS_HOLD_MS = 740;

/**
 * Technique (SCOPE.md §3, G5, G12):
 * A masked ring sits on the button's own box — padding + mask-composite:"exclude" knocks
 * out the interior, leaving only a border-width annulus (the classic gradient-border
 * trick). Two children live inside that mask, so both are clipped to the ring for free:
 *   - the lap: an oversized conic-gradient square, rotated exactly once by @keyframes
 *     (transform + opacity only — compositor-only, G12).
 *   - the glow: a flat fill of the same colour, held at a low opacity once the lap hands
 *     off (G4: the settle is the point, not the trip around).
 * `@keyframes hui-trace-lap` ships via registry.json's `css` field (AUTHORING.md §4) and
 * this repo's app/globals.css, so nothing here requires a manual stylesheet edit on
 * install (docs/AUTHORING.md §6 gate).
 *
 * G5's exception is named for this effect specifically: keyframes are correct here
 * because the lap is genuinely continuous, one-shot motion, not something a cursor
 * retargets — transitions only take over for the settle and the leave.
 *
 * Touch (G8): without hover, a press runs the same lap and settle, and a tap gets all of it.
 *
 * Named group (G15/G16): `group/trace` — not a bare `group`. Tailwind's `group-hover:`
 * matches ANY ancestor carrying the `group` class, and components/gallery/tile.tsx puts
 * a bare `group` on the tile `<article>`. An unnamed group here would fire the lap the
 * moment the cursor enters the tile, ~100px before it reaches the button — in the one
 * place the effect is demonstrated, the lap would finish before the user arrives. The
 * `/trace` namespace scopes matching to this button specifically.
 */
export function BorderTraceButton({
  traceColor = "currentColor",
  className,
  children,
  ...props
}: BorderTraceButtonProps) {
  /**
   * G8: a finger has no hover, so on touch a press sets `data-hui-press` and the classes
   * below treat it as arrival. A quick tap still gets all of it, a scroll cancels it, and it
   * always clears itself. The host is found through its child, so a ref passed to this
   * component is left alone.
   */
  const inner = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
    const control: HTMLElement = host;
    let step: number | undefined;
    let pressed = false;
    /** When this press began to play. 0 while it is still waiting. */
    let playedAt = 0;

    const play = () => {
      playedAt = performance.now();
      host.dataset.huiPress = "";
    };
    const rest = () => {
      delete host.dataset.huiPress;
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      window.clearTimeout(step);
      pressed = true;
      playedAt = 0;
      step = window.setTimeout(play, PRESS_WAIT_MS);
    };
    const up = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      // A tap can be over before the wait is. It was still a press.
      if (!playedAt) play();
      step = window.setTimeout(rest, PRESS_HOLD_MS - (performance.now() - playedAt));
    };
    const cancel = (event: PointerEvent) => {
      if (!event.isPrimary || !pressed) return;
      window.clearTimeout(step);
      pressed = false;
      // Even if this touch never played: a tap just before may have, and be waiting to clear.
      rest();
    };

    control.addEventListener("pointerdown", down);
    control.addEventListener("pointerup", up);
    control.addEventListener("pointercancel", cancel);
    return () => {
      window.clearTimeout(step);
      rest();
      control.removeEventListener("pointerdown", down);
      control.removeEventListener("pointerup", up);
      control.removeEventListener("pointercancel", cancel);
    };
  }, []);

  return (
    <button
      style={{ "--hui-trace-color": traceColor } as React.CSSProperties}
      className={[
        "group/trace relative isolate inline-flex items-center justify-center",
        // Press feedback (G11, G12): compositor-only scale, written as an arbitrary
        // `transform` property (magnetic-button.tsx's form) rather than the `scale-*`
        // utility. In Tailwind v4, `scale-[0.97]` emits the standalone `scale` property,
        // not `transform` — neither transition below names `scale`, so a `scale-*`
        // utility here would snap on both press and release instead of animating.
        // Only :active ever sets a `transform` value; the base rule only supplies the
        // release transition, so when :active stops matching, this 420ms spring picks up
        // the change back to rest (G3, G4).
        "[transition:transform_420ms_cubic-bezier(0.34,1.4,0.64,1)]",
        "active:[transform:scale(0.97)]",
        "active:[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)]",
        // G9 — a keyboard user has no cursor, so :focus-visible below drives the exact
        // same lap-then-glow arrival as :hover. This ring just makes the focus itself
        // legible on top of it. No ring-offset: its default colour is white and halos on
        // non-white backgrounds (magnetic-button.tsx documents the same call) — and
        // there's no flood here for an offset to clear in the first place.
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
        // The lap is the answer to a tap, so the browser's own flash is not needed.
        "[-webkit-tap-highlight-color:transparent]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {/*
       * The settle: an inner blurry glow in the border's own colour, held while the pointer
       * or focus stays. This is what the lap hands off to, and it sits OUTSIDE the ring's
       * mask on purpose — the mask exists to cut everything but the 1.5px band, and a glow
       * confined to that band is just a brighter border. Bleeding inward from the edge is
       * what makes the button read as lit rather than outlined.
       *
       * The shadow itself never animates — only its opacity does (G12). An inset shadow is
       * a paint, so transitioning its colour or spread would be exactly the standing cost
       * that gate rules out; a static shadow on a layer whose opacity moves is compositor
       * work.
       *
       * It waits out the lap so the two do not arrive together, then holds.
       */}
      <span
        ref={inner}
        aria-hidden="true"
        className={[
          "absolute inset-0 opacity-0",
          "[transition:opacity_400ms_ease]",
          "motion-safe:pointer-fine:group-hover/trace:opacity-100",
          "motion-safe:pointer-fine:group-hover/trace:[transition:opacity_320ms_ease_420ms]",
          "motion-safe:group-focus-visible/trace:opacity-100",
          "motion-safe:group-data-[hui-press]/trace:opacity-100",
          "motion-safe:group-focus-visible/trace:[transition:opacity_320ms_ease_420ms]",
          "motion-safe:group-data-[hui-press]/trace:[transition:opacity_320ms_ease_420ms]",
          // G10 — reduced motion keeps the glow and drops the wait, arriving settled.
          "motion-reduce:pointer-fine:group-hover/trace:opacity-100",
          "motion-reduce:pointer-fine:group-hover/trace:[transition:opacity_180ms_ease]",
          "motion-reduce:group-focus-visible/trace:opacity-100",
          "motion-reduce:group-data-[hui-press]/trace:opacity-100",
          "motion-reduce:group-focus-visible/trace:[transition:opacity_180ms_ease]",
          "motion-reduce:group-data-[hui-press]/trace:[transition:opacity_180ms_ease]",
        ].join(" ")}
        style={
          {
            borderRadius: "inherit",
            zIndex: 0,
            pointerEvents: "none",
            boxShadow:
              "inset 0 0 14px 0 color-mix(in oklch, var(--hui-trace-color) 42%, transparent)",
          } as React.CSSProperties
        }
      />

      {/*
       * Ring mask: static, never animated, so it costs nothing at rest (G12/G13 only
       * constrain what actually moves). padding controls the visible band's thickness;
       * the two-layer content-box/border-box mask XORed with "exclude" leaves only that
       * band opaque. Both the unprefixed `mask*` and `-webkit-mask*` pairs are set
       * explicitly — without the unprefixed pair, an engine that doesn't alias
       * `-webkit-mask` renders no mask at all, i.e. a filled rectangle under a colour
       * wash, not a degraded ring. border-radius: inherit keeps it locked to whatever
       * shape the consumer's className puts on the button. overflow: hidden confines the
       * oversized children below to this box before the mask even applies.
       */}
      <span
        aria-hidden="true"
        style={
          {
            position: "absolute",
            inset: 0,
            zIndex: 0,
            overflow: "hidden",
            borderRadius: "inherit",
            padding: "1.5px",
            pointerEvents: "none",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            maskComposite: "exclude",
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
          } as React.CSSProperties
        }
      >
        {/*
         * The hold: a flat fill of the ring. Rest: invisible. Armed (hover/focus-visible,
         * motion allowed): rises to a low opacity, delayed ~450ms so it starts climbing
         * before the lap's own tail (keyframe 88%-100% of a 600ms lap = 528ms-600ms) has
         * finished fading — the handoff reads as one gesture, not a cut (G4). At a 600ms
         * lap + ~450ms delay the hold is reachable within a normal pass over a button, not
         * only after a full second of held-still hovering (G15: "holding" has to actually
         * be reachable). Leave: an un-gated, un-delayed opacity transition always sits on
         * the base rule, so whatever state the glow is in when the pointer/focus leaves,
         * it eases cleanly back to 0 — no stranded state, mid-lap or fully settled (G3:
         * 350-450ms release band; plain ease is correct for opacity per G2).
         *
         * `pointer-fine:` (built-in variant) gates every hover-triggered rule here,
         * including the reduced-motion one — `group-hover:` already supplies
         * `@media (hover: hover)` itself (Tailwind v4's default), so stacking
         * `pointer-fine:` on top reproduces G7's full
         * `(hover: hover) and (pointer: fine)` on both the motion-safe AND
         * motion-reduce branches symmetrically. Focus-visible rules stay ungated — a real
         * keyboard has no hover capability to check (G9).
         */}
        <span
          aria-hidden="true"
          className={[
            "absolute inset-0 opacity-0",
            "[transition:opacity_400ms_ease]",
            "motion-safe:pointer-fine:group-hover/trace:opacity-45",
            "motion-safe:pointer-fine:group-hover/trace:[transition:opacity_200ms_ease]",
            "motion-safe:group-focus-visible/trace:opacity-45",
            "motion-safe:group-data-[hui-press]/trace:opacity-45",
            "motion-safe:group-focus-visible/trace:[transition:opacity_200ms_ease]",
            "motion-safe:group-data-[hui-press]/trace:[transition:opacity_200ms_ease]",
            // G10 — reduced motion keeps the information (the glow still appears) and
            // drops the delay along with the lap: it jumps straight to settled.
            "motion-reduce:pointer-fine:group-hover/trace:opacity-45",
            "motion-reduce:pointer-fine:group-hover/trace:[transition:opacity_180ms_ease]",
            "motion-reduce:group-focus-visible/trace:opacity-45",
            "motion-reduce:group-data-[hui-press]/trace:opacity-45",
            "motion-reduce:group-focus-visible/trace:[transition:opacity_180ms_ease]",
            "motion-reduce:group-data-[hui-press]/trace:[transition:opacity_180ms_ease]",
          ].join(" ")}
          style={{ background: "var(--hui-trace-color)" } as React.CSSProperties}
        />

        {/*
         * The lap: one point of light, one rotation, then it fades into the glow above.
         * Oversized (300% of the ring, recentred) so a full rotation clears every corner
         * of any reasonable aspect ratio.
         *
         * The gradient head/tail below is wide on purpose. Rotating one conic-gradient
         * behind a rectangular mask does not move at a uniform pixel speed: local speed
         * is proportional to the distance from the rotation centre to the ring at that
         * point, and on a wide pill that distance is far smaller at the top/bottom-centre
         * than at the rounded ends — on this preview's ~2.5:1 pill the difference is
         * roughly an order of magnitude, not "slight". A narrow gradient stop all but
         * disappears along the slow straight edges. Widening it keeps the core legible
         * there; the cost is a longer streak through the fast corners, which reads as a
         * motion-blur trail rather than a glitch. Fully equalising the speed would mean
         * tracing the actual border path (an SVG stroke-dashoffset redesign) instead of a
         * rotated conic-gradient — a different technique, out of scope for this fix.
         *
         * Base rule carries the leave transition for opacity ONLY — no `transform` in the
         * list. Leaving mid-rotation removes the `animation` rule, which reverts
         * `transform` to the base `rotate(0deg)` outright — there is no other value for
         * it to hold. Putting `transform` in the transition would have driven that revert
         * through every intermediate angle, i.e. sent the light backwards around the
         * ring, with spring overshoot on top, and is also engine-dependent (some engines
         * don't start a transition off a value change caused by an animation being
         * removed, which would make it a hard cut instead). Dropping it trades a
         * theoretical one-frame position reset for an honest, always-smooth fade: the
         * reset is masked by the opacity transition starting on the very same frame, and
         * the layer is already mostly transparent for anyone who left during the hold
         * (the common case) or fading fast for anyone who left mid-lap.
         */}
        <span
          aria-hidden="true"
          className={[
            "absolute top-1/2 left-1/2 h-[300%] w-[300%] opacity-0",
            "[transform:translate(-50%,-50%)_rotate(0deg)]",
            "[transition:opacity_380ms_ease]",
            // Capable pointer + motion allowed: exactly one lap (G5, G7, G15 — reachable
            // in well under a second; see the glow comment above for the retiming math).
            "motion-safe:pointer-fine:group-hover/trace:[animation:hui-trace-lap_600ms_linear_1]",
            // Keyboard arrival: same single lap, no pointer/touch gate (G9).
            "motion-safe:group-focus-visible/trace:[animation:hui-trace-lap_600ms_linear_1]",
            "motion-safe:group-data-[hui-press]/trace:[animation:hui-trace-lap_600ms_linear_1]",
            // G10 — under reduced motion the lap never runs; only the glow (above) marks
            // the arrival. Movement is removed, the meaning (something is armed) stays.
          ].join(" ")}
          style={
            {
              background:
                "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 255deg, color-mix(in oklch, var(--hui-trace-color) 45%, transparent) 300deg, var(--hui-trace-color) 344deg, var(--hui-trace-color) 360deg)",
            } as React.CSSProperties
          }
        />
      </span>

      <span className="relative z-[1]">{children}</span>
    </button>
  );
}
