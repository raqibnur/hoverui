"use client";

import * as React from "react";

type ExplodedLayer = {
  /** What is on this layer. Leave the rest of it clear, so the ones below show through. */
  face?: React.ReactNode;
  /** Classes for the layer: a background, a border. */
  className?: string;
  /** Gives it a thickness when open, in this colour. For the layer at the bottom. */
  edge?: string;
  /** What it is, in a word. It comes in beside the layer as the card opens. */
  label?: string;
};

type ExplodedCardProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the card is the link, so its own focus opens it.
   * As a `div`, put something focusable in the children for keyboard users.
   */
  as?: "div" | "a";
  /**
   * The layers, from the top down. Three to six. One on another they are the finished card.
   * Decoration: say what matters in the children, or in an `aria-label`.
   */
  layers: ExplodedLayer[];
  /** The width of the card at rest, as a percentage of the space it stands in. */
  width?: number;
  /** Its width divided by its height. A bank card is 1.586. */
  ratio?: number;
  /** How far apart the layers are when open, as a percentage of the space. */
  lift?: number;
  /** Classes for every layer: a radius. */
  layerClassName?: string;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** On touch, how long after it is on screen it opens, so it is not missed. */
const SEEN_WAIT_MS = 250;
/** And how long it stays open, from when it starts to move. */
const SEEN_HOLD_MS = 2800;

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

/** The view when it is open, in degrees, and how much smaller the card is drawn in it. */
const TURN = 30;
const TIP = 56;
const OPEN = 0.84;
/** How far it moves over when open, in % of the space, to leave room for the labels. */
const ASIDE = 10;
const rad = (degrees: number) => (degrees * Math.PI) / 180;
/** Browsers round a long fraction, and React then warns that the server's differs. */
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Technique (G4, G5, G12).
 *
 * At rest the layers lie flat on one another and are one card. To open, every layer turns to
 * the same view by the same amount, and moves straight up or down by its place in the pile. So
 * the card tips back and comes apart in one motion, and there is no 3D scene to sort: each
 * layer is one transform, and they are painted from the bottom up.
 *
 * Everything is measured in the width of the space (`cqw`), so it all scales together, and the
 * room it needs when open is there from the start. Nothing around it moves.
 *
 * It opens in 560ms on the out-curve, which is most of the way there by 180ms: it is a passage,
 * from a card to what it is made of, and G3 names it. It shuts in G3's release band.
 *
 * G8: at rest it is the finished card. Where there is no hover it opens, stays a moment and
 * shuts, once, the first time it is on screen. G10: under reduced motion it is open or shut,
 * with nothing in between, and nothing plays by itself.
 */
export function ExplodedCard({
  as = "div",
  layers,
  width = 66,
  ratio = 1.586,
  lift = 7,
  layerClassName = "rounded-[2.6cqw]",
  className,
  children,
  ...props
}: ExplodedCardProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, as);

  const middle = (layers.length - 1) / 2;
  const aside = layers.some(({ label }) => label) ? ASIDE : 0;
  /** How far the corner nearest the labels is from the middle, when it is open. */
  const corner = ((width * OPEN) / 2) * (Math.cos(rad(TURN)) + Math.sin(rad(TURN)) / ratio);
  const timing =
    "motion-safe:duration-[420ms] motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-data-[hui-on]/exploded:duration-[560ms]";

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
        className="pointer-events-none absolute inset-0 isolate block select-none [container-type:inline-size]"
      >
        {layers.map(({ face, className: own = "", edge, label }, i) => (
          <React.Fragment key={i}>
            <span
              className={[
                "absolute top-1/2 left-1/2 block [translate:-50%_-50%]",
                "[transform:translate(calc(var(--hui-go)*var(--hui-aside)),calc(var(--hui-go)*var(--hui-up)))_scale(calc(1-var(--hui-go)*var(--hui-less)))_rotateX(calc(var(--hui-go)*var(--hui-tip)))_rotateZ(calc(var(--hui-go)*var(--hui-turn)))]",
                "motion-safe:transition-transform",
                timing,
              ].join(" ")}
              style={
                {
                  "--hui-aside": `${aside}cqw`,
                  "--hui-up": `${round((i - middle) * lift)}cqw`,
                  "--hui-less": round(1 - OPEN),
                  "--hui-tip": `${TIP}deg`,
                  "--hui-turn": `${-TURN}deg`,
                  width: `${width}cqw`,
                  height: `${round(width / ratio)}cqw`,
                  zIndex: layers.length - i,
                } as React.CSSProperties
              }
            >
              {edge ? (
                // Copies of its outline, along the way that comes out as straight down in the view.
                <span
                  className={`absolute inset-0 block opacity-[var(--hui-go)] motion-safe:transition-opacity ${timing} ${layerClassName}`}
                  style={{
                    boxShadow: [1, 2, 3, 4]
                      .map((step) => `${round(-step * 0.25)}cqw ${round(step * 0.43)}cqw 0 ${edge}`)
                      .join(","),
                  }}
                />
              ) : null}
              <span className={`absolute inset-0 block overflow-hidden ${layerClassName} ${own}`}>{face}</span>
            </span>
            {label ? (
              <span
                className="absolute top-1/2 left-[4cqw] flex items-center gap-[1.6cqw] text-[max(12px,3.2cqw)] leading-none whitespace-nowrap opacity-[var(--hui-go)] motion-safe:[transition:opacity_160ms_ease] motion-safe:group-data-[hui-on]/exploded:[transition:opacity_240ms_ease_140ms]"
                style={{
                  width: `${round(50 + aside - corner - 4 - 0.8)}cqw`,
                  transform: `translateY(calc(-50% + ${round((i - middle) * lift)}cqw))`,
                }}
              >
                {label}
                <span className="block h-px flex-1 bg-current opacity-25" />
              </span>
            ) : null}
          </React.Fragment>
        ))}
      </span>
      {children}
    </Tag>
  );
}
