"use client";

import * as React from "react";

type ExplodedLayer = {
  /** What is on top of this layer. Drawn flat and square: the component turns it to the view. */
  face: React.ReactNode;
  /** Classes for the layer: a solid background, and a radius. */
  className?: string;
  /** The colour of its sides: a darker shade of the background. */
  edge?: string;
};

type ExplodedCardProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the card is the link, so its own focus opens it.
   * As a `div`, put something focusable in the children for keyboard users.
   */
  as?: "div" | "a";
  /** The parts, from the top down. Three to five. Decoration: say what matters in the children. */
  layers: ExplodedLayer[];
  /** The side of one layer in px. The drawing is 1.42 times as wide as this. */
  size?: number;
  /** How thick a layer is, in px. */
  thickness?: number;
  /** How far apart the layers are when open, from one top to the next, in px. */
  lift?: number;
  /** Classes for the dashed lines between the corners: a border colour. */
  lineClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** On touch, how long after it is on screen it opens, so it is not missed. */
const SEEN_WAIT_MS = 250;
/** And how long it stays open, from when it starts to move. */
const SEEN_HOLD_MS = 2200;

/**
 * Keeps `data-hui-on` on the effect while a cursor is over it or it has keyboard focus, and
 * where there is no hover, for a moment the first time it is on screen. The host is found
 * through its child, so a ref passed to this component is left alone.
 */
function useOpen(inner: React.RefObject<HTMLElement | null>, as: string) {
  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
    let hovering = false;
    let focused = false;
    let seen = false;
    let next: number | undefined;

    const sync = () => host.toggleAttribute("data-hui-on", hovering || focused || seen);
    const enter = (event: PointerEvent) => {
      // G7: a finger is not a cursor, on any device.
      if (event.pointerType === "touch" || !window.matchMedia(FINE_POINTER).matches) return;
      hovering = true;
      sync();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = false;
      sync();
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, and must not hold it.
      focused = event.target instanceof Element && event.target.matches(":focus-visible");
      sync();
    };
    const blur = () => {
      focused = false;
      sync();
    };

    let observer: IntersectionObserver | undefined;
    if (
      !window.matchMedia(FINE_POINTER).matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const play = () => {
        observer?.disconnect();
        seen = true;
        sync();
        next = window.setTimeout(() => {
          seen = false;
          sync();
        }, SEEN_HOLD_MS);
      };
      observer = new IntersectionObserver(
        (entries) => {
          // Cleared on the way out, so one that is only scrolled past keeps its turn.
          window.clearTimeout(next);
          if (entries[entries.length - 1].isIntersecting) next = window.setTimeout(play, SEEN_WAIT_MS);
        },
        { threshold: 0.6 },
      );
      observer.observe(host);
    }

    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    // Pressing takes over from the keyboard. The browser sends no focus event for it.
    host.addEventListener("pointerdown", blur);
    return () => {
      observer?.disconnect();
      window.clearTimeout(next);
      host.removeAttribute("data-hui-on");
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
      host.removeEventListener("pointerdown", blur);
    };
  }, [inner, as]);
}

/** Half the diagonal of a square with a side of 1, and what is left of its height in this view. */
const HALF = Math.SQRT1_2;
const FLAT = Math.cos((55 * Math.PI) / 180);
/** Browsers round a long fraction of a px, and React then warns that the server's differs. */
const px = (value: number) => Math.round(value * 100) / 100;

/**
 * Technique (G4, G5, G12).
 *
 * The object is always seen from the same corner, and only the parts move: straight up and down
 * the one axis they were put together on, by an amount in proportion to their place in the
 * pile. Shut, each is one thickness from the next, so they make a solid block.
 *
 * The view has no perspective, so it is a fixed transform on each face, and lifting a part is
 * one translate outside it. The sides are a pile of hard shadows, one px apart, along the
 * direction that comes out as straight down in this view. They are never animated.
 *
 * Every layer above the bottom one carries the three dashed lines to the corners of the one
 * below, clipped to the gap on the same timing as the lift.
 *
 * It opens in G3's enter band on the out-curve and shuts in its release band on the spring,
 * so the parts press together before they rest. The room it needs when open is there from the
 * start, so nothing around it moves.
 *
 * G8: at rest it is the finished object. Where there is no hover it opens, stays a moment and
 * shuts, once, the first time it is on screen. G10: under reduced motion it is open or shut,
 * with nothing in between, and nothing plays by itself.
 */
export function ExplodedCard({
  as = "div",
  layers,
  size = 132,
  thickness = 9,
  lift = 40,
  lineClassName = "border-neutral-400",
  className,
  children,
  ...props
}: ExplodedCardProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, as);

  const middle = (layers.length - 1) / 2;
  const depth = Math.round(thickness / (2 * HALF * FLAT));
  const timing =
    "motion-safe:[transition-duration:calc(420ms-160ms*var(--hui-go))] motion-safe:[transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)] motion-safe:group-data-[hui-on]/exploded:[transition-timing-function:cubic-bezier(0.23,1,0.32,1)] motion-reduce:[transition-duration:0ms]";
  // Where the left, right and front corners are, from the middle of a layer.
  const corners = [
    [-HALF, 0],
    [HALF, 0],
    [0, HALF * FLAT],
  ];

  return (
    <Tag
      {...props}
      className={[
        "group/exploded relative block",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
        "[-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the card is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        ref={inner}
        aria-hidden="true"
        className="pointer-events-none relative isolate mx-auto block"
        style={{
          width: px(size * 2 * HALF),
          height: px(size * 2 * HALF * FLAT + (layers.length - 1) * lift + thickness),
        }}
      >
        {layers.map(({ face, className: layerClassName = "bg-white", edge = "#a3a3a3" }, i) => (
          <span
            key={i}
            className={`absolute left-1/2 block transition-transform [transform:translateY(calc(var(--hui-place)*(var(--hui-shut)+var(--hui-go)*var(--hui-gap))))] ${timing}`}
            style={
              {
                "--hui-place": i - middle,
                "--hui-shut": `${thickness}px`,
                "--hui-gap": `${lift - thickness}px`,
                top: `calc(50% - ${thickness / 2}px)`,
                // The top one comes first in the source, and is in front.
                zIndex: layers.length - i,
              } as React.CSSProperties
            }
          >
            {i < layers.length - 1 &&
              corners.map(([x, y], corner) => (
                <span
                  key={corner}
                  className={`absolute block border-l border-dashed transition-[clip-path] [clip-path:inset(0_-1px_calc(100%*(1-var(--hui-go)))_-1px)] ${timing} ${lineClassName}`}
                  style={{
                    // A little inside the corner, which is rounded.
                    left: px(x * (size - 8)),
                    top: px(y * (size - 8) + thickness),
                    height: lift - thickness,
                  }}
                />
              ))}
            <span
              className={`absolute block [transform:rotateX(55deg)_rotateZ(-45deg)] ${layerClassName}`}
              style={{
                width: size,
                height: size,
                left: -size / 2,
                top: -size / 2,
                boxShadow: Array.from(
                  { length: depth },
                  (_, step) => `${-step - 1}px ${step + 1}px 0 ${edge}`,
                ).join(","),
              }}
            >
              {face}
            </span>
          </span>
        ))}
      </span>
      {children}
    </Tag>
  );
}
