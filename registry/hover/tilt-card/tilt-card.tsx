"use client";

import * as React from "react";

type TiltCardProps = React.ComponentPropsWithoutRef<"div"> & {
  /**
   * Maximum rotation in degrees at the far corners. SCOPE §6 caps this at 8, and the cap
   * is the effect: 15-20 degrees is the dated version, and it is dated because a real
   * panel that far off-axis would show a completely different reflection.
   */
  maxTilt?: number;
  /**
   * Viewing distance in px. Larger is flatter and more expensive-looking; below about
   * 600 the perspective distortion starts to read as a video game.
   */
  perspective?: number;
  /**
   * The two ends of the sheen. They are props because the sheen is half the effect and
   * its legibility depends entirely on the surface underneath it — see the note above
   * the component. The defaults suit a light card carrying dark text.
   */
  sheenLight?: string;
  sheenShade?: string;
};

/** Cursor tracking. G3's band is 100-140ms; the panel should feel attached to the cursor. */
const TRACK = 120;
const TRACK_EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/**
 * Focus arrival. A keyboard user is not tracking a cursor, so this is an enter, not a
 * track — G3's enter band is 180-260ms. At the tracking duration a 14px lift pops instead
 * of lifting, and G9's whole point is that the keyboard user receives the arrival.
 */
const ENTER = 220;

/** Release: slow, with overshoot, so the panel settles like it has mass (G3, G4). */
const RELEASE = 420;
const RELEASE_EASE = "cubic-bezier(0.34, 1.4, 0.64, 1)";

/**
 * The sheen's own fade, kept off the panel's timing on purpose. MOTION.md's easing note
 * says plain ease is correct for opacity, and the release spring is actively wrong here:
 * it crosses 1 at roughly half its duration, so an opacity run to 0 would finish around
 * 207ms of the 420ms and leave the specular gone while the panel is still overshooting
 * home. The two halves of the effect must land together.
 */
const FADE = 220;

/**
 * How long a finger has to stay before the card answers. Every scroll that starts here begins
 * as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;

/**
 * How far the sheen slides, as a share of its own box, opposite the tilt (SCOPE §6).
 *
 * This is bounded by SHEEN_INSET, not chosen freely. The sheen box is
 * `100 + 2*SHEEN_INSET` percent of the panel, so a travel of T% of that box moves it
 * `T * (100 + 2*SHEEN_INSET) / 100` percent of the panel. To keep the panel covered at
 * full deflection the leading edge must not cross the panel's edge:
 *
 *     SHEEN_INSET >= SHEEN_TRAVEL * (100 + 2*SHEEN_INSET) / 100
 *
 * At 60 and 18 that is 60 >= 39.6, which holds with room to spare. Raising the travel
 * without raising the inset uncovers a strip of the panel and exposes the hard start of
 * the gradient as an edge — the "flat highlight" failure, arrived at sideways.
 */
const SHEEN_INSET = 60;
const SHEEN_TRAVEL = 18;

/**
 * G8 — the sheen never fully leaves. Glass that only reflects while you point at it is a
 * glare switch, and a glare that switches on is the median tilt card. The resting value is
 * the effect arrived and settled, which is also what docs/DESIGN.md §Touch requires: it is
 * what a phone sees until a finger lands, and it has to look finished on its own. Hovering
 * raises it and, more importantly, *moves* it —
 * the travel is what hover adds, not the reflection's existence.
 */
const SHEEN_REST = "0.4";

/** G9 — a keyboard user gets the arrival, not the tracking: it lifts, it does not tilt. */
const FOCUS_LIFT = 14;

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Technique (G12, G14):
 *
 * One element. The viewing distance lives inside the panel's own transform as
 * `perspective()` rather than on a parent, so the vanishing point is the panel's own
 * transform-origin. An ancestor `perspective` property would key the projection to the
 * ancestor's centre, and an ancestor sized by layout does not track a panel sized by the
 * consumer's own width — the panel would shear and drift sideways instead of pivoting.
 * Dropping the wrapper also puts the listeners on the thing the user is actually pointing
 * at, so there is no strip of dead space beside the panel where enter fires and the
 * clamp paints a frozen full deflection.
 *
 * The panel's rotation and the sheen's travel are written as direct inline style
 * assignments rather than through shared custom properties. That is a performance
 * decision: a custom property set on an ancestor invalidates style for everything beneath
 * it, and a card's children are arbitrary consumer content, so on a busy card that would
 * mean re-resolving a whole subtree at pointer rate. Writing the two values directly
 * touches only the two elements that move.
 *
 * Nothing animates a property off G12's list — the panel rotates, the sheen slides and
 * fades, and that is all.
 *
 * SHEEN LEGIBILITY, and the limit of this component: the sheen carries a light end and a
 * shaded end rather than one bright band, because on a near-white surface there is almost
 * no headroom above the paper. Measured over #F4F5F2 the light end tops out near +8/255
 * while the shade reaches about -18/255, so the shaded end is what a viewer actually
 * registers. That balance depends on `sheenShade` resolving to something darker than the
 * card. It defaults to currentColor, which is right for a light card with dark text and
 * wrong for a dark card or one with pale text — there the shade collapses and the light
 * end blows out, leaving a single unmoving band, which is SCOPE §6's "flat highlight".
 * On any surface that is not light-with-dark-text, pass both props explicitly.
 *
 * G8: on touch the panel yields under a finger, follows it across, and springs flat when it
 * lifts. `touch-action` leaves vertical swipes to the page and gives sideways ones to the
 * card. Inside something that scrolls sideways, pass `touchAction: "auto"` in `style`, and
 * it answers a press alone.
 *
 * The travel itself is unconditional: the light/shade boundary sweeps corner to corner
 * across the deflection range and it sweeps against the rotation, because a reflection is
 * a function of viewing angle and must not ride along with the panel.
 */
export function TiltCard({
  maxTilt = 8,
  perspective = 900,
  sheenLight = "white",
  sheenShade = "currentColor",
  className,
  children,
  ...props
}: TiltCardProps) {
  const panel = React.useRef<HTMLDivElement>(null);
  const sheen = React.useRef<HTMLSpanElement>(null);

  const box = React.useRef<DOMRect | null>(null);
  const tracking = React.useRef(false);
  /** Hover and focus are held apart so neither one's exit cancels the other. */
  const hovering = React.useRef(false);
  const focused = React.useRef(false);
  /** Last pointer position, so focus and blur can repaint in place rather than snapping. */
  const at = React.useRef({ x: 0, y: 0 });

  /**
   * A finger on the card: where it is, and when the effect rose under it (0 while waiting).
   * Apart from the cursor, which on a touchscreen laptop may be resting here as well.
   */
  const finger = React.useRef<{ x: number; y: number; since: number } | null>(null);
  /** The next step of a touch: the wait before it answers, or the hold before it lets go. */
  const step = React.useRef<number | undefined>(undefined);

  /** Detach for the document-level listeners; null when not tracking. */
  const release = React.useRef<(() => void) | null>(null);
  /** Set by scroll, resize and a finger landing; consumed by `deflection`, which re-measures. */
  const stale = React.useRef(false);

  /**
   * The panel's UNTRANSFORMED box, read by neutralising the transform for the duration of
   * the measurement.
   *
   * `getBoundingClientRect` reports the projected box, so reading it while the panel is
   * turned maps the cursor against the wrong rectangle. Reconstructing the flat box from the projected one is
   * tempting and does not work: with `perspective()` in the same transform the near edge
   * grows by more than the far edge shrinks, so the projected centre is not the flat centre
   * either. Measured at 8 degrees on the shipped preview, that error is 2.67px — larger
   * than the 3.9px edge recession this box exists to defend against — a 2.67px error
   * against a 3.9px band is not a fix.
   *
   * So the transform comes off, the rect is read, and it goes straight back on. Two details
   * that are not optional:
   *
   * The LONGHAND is round-tripped, never the `transition` shorthand. Every write in this
   * file sets `transitionProperty`/`Duration`/`TimingFunction` individually and none sets a
   * delay, so `el.style.transition` reads back as the empty string. Saving that and
   * restoring it does not restore anything — it REMOVES all three, and the panel computes
   * `transition-property: all` from the first hover onward, which is the failure G1 opens
   * with, plus a duration of 0s that hard-snaps the tracking to the cursor. Verified.
   *
   * And the restored transform is committed while transitions are still off. Reading the
   * rect is a style-change event, so it commits `transform: none` as the BEFORE-change
   * style; re-enable transitions first and the next recalc sees flat -> tilted and starts a
   * fresh transition from flat, snapping the panel on every scroll frame under a held hover
   * (G5). The forced reflow between the two writes is what pins it.
   */
  const measure = () => {
    const p = panel.current;
    if (!p) {
      box.current = null;
      return;
    }
    const transform = p.style.transform;
    const property = p.style.transitionProperty;
    p.style.transitionProperty = "none";
    p.style.transform = "none";
    box.current = p.getBoundingClientRect();
    p.style.transform = transform;
    void p.offsetWidth;
    p.style.transitionProperty = property;
  };

  /** Is a pointer inside the flat box? The one question both exit paths ask. */
  const inFlatBox = (clientX: number, clientY: number) => {
    const b = box.current;
    if (!b || b.width === 0 || b.height === 0) return false;
    return clientX >= b.left && clientX <= b.right && clientY >= b.top && clientY <= b.bottom;
  };

  /**
   * A scroll under a held hover moves the box the pointer is mapped against — but this only
   * marks it stale, and the re-measure happens in `deflection`, when the box is next read.
   * Scroll is not human-frequency: it fires per frame and keeps firing through momentum, and
   * `measure()` is now two style mutations and a forced layout. Doing that work in the
   * scroll handler is the most expensive place in the frame to do it, and on touch it runs
   * during every drag-scroll, on exactly the device class G14 exists to protect.
   */
  React.useEffect(() => {
    const onShift = () => {
      if (hovering.current || finger.current) stale.current = true;
    };
    window.addEventListener("scroll", onShift, true);
    window.addEventListener("resize", onShift);
    return () => {
      window.removeEventListener("scroll", onShift, true);
      window.removeEventListener("resize", onShift);
      // The document listener outlives this component otherwise — it is attached on enter,
      // and an unmount mid-hover never reaches stopHover().
      release.current?.();
      release.current = null;
      window.clearTimeout(step.current);
    };
  }, []);

  /**
   * G1 — every property named. The sheen's opacity keeps its own duration and plain ease
   * via positional lists, so `setMotion` can retime the travel without dragging the fade
   * onto the release spring.
   */
  const setMotion = (ms: number, ease: string) => {
    const p = panel.current;
    const s = sheen.current;
    if (p) {
      p.style.transitionDuration = `${ms}ms`;
      p.style.transitionTimingFunction = ease;
    }
    if (s) {
      s.style.transitionDuration = `${ms}ms, ${FADE}ms`;
      s.style.transitionTimingFunction = `${ease}, ease`;
    }
  };

  const paint = (nx: number, ny: number, lifted: boolean) => {
    const p = panel.current;
    const s = sheen.current;
    if (!p || !s) return;
    // Positive rotateY sends the right edge away, positive rotateX sends the top away —
    // so the panel yields where the cursor pushes it, which is the read SCOPE §6 asks for.
    p.style.transform = `perspective(${perspective}px) rotateX(${(-ny * maxTilt).toFixed(2)}deg) rotateY(${(nx * maxTilt).toFixed(2)}deg) translateZ(${lifted ? FOCUS_LIFT : 0}px)`;
    s.style.transform = `translate3d(${(-nx * SHEEN_TRAVEL).toFixed(2)}%, ${(-ny * SHEEN_TRAVEL).toFixed(2)}%, 0)`;
    s.style.opacity = "1";
  };

  const rest = () => {
    const p = panel.current;
    const s = sheen.current;
    if (!p || !s) return;
    setMotion(RELEASE, RELEASE_EASE);
    p.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateZ(0px)`;
    s.style.transform = "translate3d(0%, 0%, 0)";
    s.style.opacity = SHEEN_REST;
    at.current = { x: 0, y: 0 };
  };

  /** -1..1 from the centre, clamped so nothing past the edge can exceed the cap. */
  const deflection = (clientX: number, clientY: number) => {
    if (stale.current) {
      measure();
      stale.current = false;
    }
    const b = box.current;
    if (!b || b.width === 0 || b.height === 0) return null;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    return {
      x: clamp((clientX - (b.left + b.width / 2)) / (b.width / 2)),
      y: clamp((clientY - (b.top + b.height / 2)) / (b.height / 2)),
    };
  };

  /** Whatever still holds the panel: a finger, then the cursor, then focus, then nothing. */
  const settle = () => {
    const touch = finger.current;
    if (touch?.since) {
      setMotion(performance.now() - touch.since < ENTER ? ENTER : TRACK, TRACK_EASE);
      const to = window.matchMedia(MOTION_OK).matches && deflection(touch.x, touch.y);
      if (to) paint(to.x, to.y, false);
      // G10 — as for a cursor: the sheen brightens and nothing turns.
      else if (sheen.current) sheen.current.style.opacity = "1";
    } else if (hovering.current) {
      setMotion(TRACK, TRACK_EASE);
      // Under reduced motion `tracking` is always false, and a still-hovered card keeps the
      // brighter sheen, which paint leaves on and is the only feedback it gives.
      if (tracking.current) paint(at.current.x, at.current.y, focused.current);
      else paint(0, 0, focused.current && window.matchMedia(MOTION_OK).matches);
    } else if (focused.current) {
      // Focus outlives the pointer: tabbing to a card and then sweeping the mouse past it
      // must not strip the keyboard state.
      setMotion(RELEASE, RELEASE_EASE);
      paint(0, 0, window.matchMedia(MOTION_OK).matches);
    } else rest();
  };

  const yieldToFinger = () => {
    if (!finger.current) return;
    finger.current.since = performance.now();
    stale.current = true;
    settle();
  };

  const endTouch = (cancelled: boolean) => {
    if (!finger.current) return;
    window.clearTimeout(step.current);
    // A tap can be over before the wait is. It was still a press, so it still plays. A
    // scroll was not one.
    if (!finger.current.since && !cancelled) yieldToFinger();
    const left = cancelled
      ? 0
      : Math.max(0, ENTER - (performance.now() - finger.current.since));
    step.current = window.setTimeout(() => {
      finger.current = null;
      settle();
    }, left);
  };

  const enter = () => {
    // Idempotent. `pointerenter` refires whenever the cursor crosses back into the element's
    // hit area, and this effect guarantees that: the receding edge fires `pointerleave`
    // (ignored), and moving back inward re-enters. Attaching again without releasing would
    // orphan the previous listener — `release.current` holds only the newest, so neither
    // stopHover() nor the unmount cleanup could ever remove the rest, and they would
    // accumulate for as long as the user keeps crossing that band.
    release.current?.();
    release.current = null;
    hovering.current = true;
    // G7 — read capability here rather than holding it in state: it only gates handler
    // work, so it must never decide what renders, and keeping it out of the render path
    // is also what keeps this component free of a server/client snapshot mismatch.
    tracking.current =
      window.matchMedia(FINE_POINTER).matches && window.matchMedia(MOTION_OK).matches;

    if (!tracking.current) {
      // G10 — under reduced motion the panel never turns and the sheen never travels. It
      // still brightens, so the card acknowledges the pointer without moving.
      if (window.matchMedia(FINE_POINTER).matches && sheen.current) {
        setMotion(ENTER, TRACK_EASE);
        sheen.current.style.opacity = "1";
      }
      return;
    }

    measure();
    setMotion(TRACK, TRACK_EASE);

    /**
     * G5 — the hover is tracked from the document, not from the panel, and this is the
     * only arrangement that does not fight itself.
     *
     * The panel yields where the cursor pushes it, so the edge nearest the cursor is always
     * the one that recedes: measured on the shipped preview, 3.9px at full deflection.
     * Hit testing runs on the projected box, so a cursor resting inside that band leaves
     * the element without moving — `pointerleave` fires, the panel springs flat, the edge
     * comes back under the cursor, `pointerenter` fires, and it oscillates for as long as
     * the hand is still. Listening on the document and deciding against the FLAT box makes
     * the panel's own motion unable to end the hover.
     */
    const onDocMove = (event: PointerEvent) => {
      // A finger elsewhere on a touchscreen laptop says nothing about the cursor.
      if (event.pointerType === "touch") return;
      const to = deflection(event.clientX, event.clientY);
      if (!to) return;
      if (!inFlatBox(event.clientX, event.clientY)) {
        stopHover();
        return;
      }
      at.current = to;
      // No media query here: G14 keeps pointer-rate work minimal, and reaching this line at
      // all already proves motion is allowed — the listener is only attached when it did.
      if (!finger.current) paint(to.x, to.y, focused.current);
    };

    /**
     * A pointer leaving the window emits no further in-document move, so the flat-box test
     * never runs and the panel would stay at full deflection with the listener attached.
     * `pointerout` with a null relatedTarget is that exit.
     */
    const onDocOut = (event: PointerEvent) => {
      if (event.pointerType !== "touch" && event.relatedTarget === null) stopHover();
    };

    document.addEventListener("pointermove", onDocMove);
    document.addEventListener("pointerout", onDocOut);
    release.current = () => {
      document.removeEventListener("pointermove", onDocMove);
      document.removeEventListener("pointerout", onDocOut);
    };
  };

  /** End the hover, however it ended: outside the flat box, or the pointer leaving the page. */
  const stopHover = () => {
    if (!hovering.current) return;
    hovering.current = false;
    tracking.current = false;
    release.current?.();
    release.current = null;
    at.current = { x: 0, y: 0 };
    settle();
  };

  /**
   * `pointerleave` is now only a fallback — for the reduced-motion path, which never
   * attaches the listener, and for a pointer that leaves the window entirely. While
   * tracking, it is ignored: it fires exactly when the receding edge slips past a stationary
   * cursor, which is the thing this effect must not treat as an exit.
   */
  const leave = (event: React.PointerEvent<HTMLDivElement>) => {
    // While tracking, this fires exactly when the receding edge slips past a stationary
    // cursor — the thing that must not count as an exit. So it defers to the flat box
    // rather than returning blind: still inside means the edge moved, not the pointer.
    if (release.current) {
      if (!inFlatBox(event.clientX, event.clientY)) stopHover();
      return;
    }
    hovering.current = false;
    tracking.current = false;
    settle();
  };

  /**
   * G9 — React's focus events bubble, so this fires for a focusable child. The
   * :focus-visible test matters because plain focus also fires on a mouse click, which
   * would otherwise lift the card on every click.
   *
   * G10 — the lift is a translation under perspective, so it is movement and is gated. A
   * reduced-motion keyboard user still gets the sheen, which is the non-moving half.
   */
  const focus = (event: React.FocusEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element) || !target.matches(":focus-visible")) {
      // A click elsewhere in the card also ends a lift the keyboard had left on.
      if (focused.current) {
        focused.current = false;
        settle();
      }
      return;
    }
    focused.current = true;
    // A finger still holds the panel. The lift follows when it lets go; see settle.
    if (finger.current?.since) return;
    const lift = window.matchMedia(MOTION_OK).matches;
    // Arriving into a held hover keeps the tracking timing so the tilt stays continuous;
    // arriving cold is an enter and takes the enter band (G3).
    setMotion(tracking.current ? TRACK : ENTER, TRACK_EASE);
    // Repaint where the pointer already is, so tabbing into a card the cursor is resting
    // on does not flatten it and then re-tilt on the next move.
    paint(at.current.x, at.current.y, lift);
    if (!lift && sheen.current) sheen.current.style.opacity = "1";
  };

  const blur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
      return;
    }
    focused.current = false;
    settle();
  };

  return (
    <div
      // G8/props — the spread comes first so a consumer's own handlers run (composed
      // below) but can never replace the ones the effect needs to reach its rest state.
      {...props}
      ref={panel}
      onPointerEnter={(e) => {
        props.onPointerEnter?.(e);
        // G7 — this path is for a cursor. A finger has its own below, on any device.
        if (e.pointerType !== "touch") enter();
      }}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        window.clearTimeout(step.current);
        finger.current = { x: event.clientX, y: event.clientY, since: 0 };
        step.current = window.setTimeout(yieldToFinger, PRESS_WAIT_MS);
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(false);
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event);
        if (event.pointerType === "touch" && event.isPrimary) endTouch(true);
      }}
      // No tracking handler here — the document listener attached on enter does it, so the
      // panel's own receding edge cannot interrupt the stream. A finger needs no such care:
      // the browser keeps sending its moves to the element it landed on.
      onPointerMove={(e) => {
        props.onPointerMove?.(e);
        if (e.pointerType !== "touch" || !e.isPrimary || !finger.current) return;
        finger.current.x = e.clientX;
        finger.current.y = e.clientY;
        // While the press is still waiting, this only remembers where the finger has got to.
        if (finger.current.since) settle();
      }}
      onPointerLeave={(e) => {
        props.onPointerLeave?.(e);
        // A finger leaves the moment it lifts, and has already been dealt with.
        if (e.pointerType !== "touch") leave(e);
      }}
      onFocus={(e) => {
        props.onFocus?.(e);
        focus(e);
      }}
      onBlur={(e) => {
        props.onBlur?.(e);
        blur(e);
      }}
      style={{
        transform: `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateZ(0px)`,
        transitionProperty: "transform",
        transitionDuration: `${RELEASE}ms`,
        transitionTimingFunction: RELEASE_EASE,
        // G13 — no will-change. It would hold a compositor layer for every card on the
        // page permanently, and the panel is cheap enough without it.
        touchAction: "pan-y pinch-zoom",
        ...props.style,
        // Pinned after the consumer's style: these three are what the effect is made of,
        // and the panel stops being a panel without them. Everything above remains
        // overridable through `style` — not through `className`, which cannot beat an
        // inline declaration at all (G16). The clipping is a real constraint on what can
        // go inside the card, so it is stated in the registry item description too.
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
      }}
      className={className}
    >
      {/*
       * The sheen. Painted once and only ever moved and faded, so it stays compositor
       * work (G12). It rests part-lit rather than absent (G6, G8) — a reflection does not
       * switch on, and on touch this is what shows until a finger lands.
       *
       * A negative stacking index keeps it above the panel's own background but beneath
       * the children, which is why the children need no wrapper of their own: wrapping
       * them would silently defeat any layout class the consumer puts on the card, since
       * every child would collapse into one box. `isolation` above contains it.
       */}
      <span
        ref={sheen}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: `-${SHEEN_INSET}%`,
          zIndex: -1,
          opacity: SHEEN_REST,
          pointerEvents: "none",
          transitionProperty: "transform, opacity",
          transitionDuration: `${RELEASE}ms, ${FADE}ms`,
          transitionTimingFunction: `${RELEASE_EASE}, ease`,
          backgroundImage: `linear-gradient(115deg, color-mix(in oklch, ${sheenLight} 78%, transparent) 0%, transparent 42%, transparent 58%, color-mix(in oklch, ${sheenShade} 9%, transparent) 100%)`,
        }}
      />
      {children}
    </div>
  );
}
