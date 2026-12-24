"use client";

import * as React from "react";

type CropImageProps = React.ComponentPropsWithoutRef<"a"> & {
  /**
   * The element to render. Pass `a` when the picture is the link, so its own focus crops it.
   * As a `div` it has no keyboard path, so use that only for a picture that is not a control.
   */
  as?: "div" | "a";
  /** The picture: one `img` or `svg`, which fills the component. */
  picture: React.ReactElement;
  /** The part worth looking at, in percent of the picture from its top left corner. */
  detail: { x: number; y: number; width: number; height: number };
  /** Classes for the four corner marks: a text colour. */
  markClassName?: string;
  /**
   * What is behind the picture, uncovered as the frame closes. Put it clear of the detail, and
   * put no links or buttons in it. On touch it shows once, for about two seconds, and under
   * reduced motion on touch not at all, so say anything that matters outside the picture too.
   */
  children?: React.ReactNode;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** On touch, how long after it is on screen it crops, so it is not missed. */
const SEEN_WAIT_MS = 250;
/** And how long it stays cropped, from when it starts to move. */
const SEEN_HOLD_MS = 2400;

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

/**
 * Technique (G4, G5, G12).
 *
 * The picture never moves and never changes size. What moves is its edge: one clip, from the
 * whole picture to the detail, each side travelling its own distance. The corner marks are
 * each in a box as big as the picture, so the same percentages move them by the same amounts
 * and they keep to the corners all the way.
 *
 * It closes in G3's enter band and opens in its release band, both on the out-curve, so
 * the edges come to rest on the detail, and on the picture, without running past.
 *
 * G8: at rest it is the whole picture. Where there is no hover it closes in, stays a moment and
 * opens again, once, the first time it is on screen. G10: under reduced motion the edges do not
 * travel. The rest of the picture fades from around the detail, and nothing plays by itself.
 */
export function CropImage({
  as = "div",
  picture,
  detail,
  markClassName = "text-neutral-900",
  className,
  style,
  children,
  ...props
}: CropImageProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const inner = React.useRef<HTMLSpanElement>(null);
  useOpen(inner, as);

  const timing =
    "motion-safe:[transition-duration:calc(420ms-160ms*var(--hui-go))] motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)]";
  const fill = "absolute inset-0 block overflow-hidden rounded-[inherit] *:block *:size-full *:object-cover";
  const mark = `absolute block size-3 border-current`;
  const right = 100 - detail.x - detail.width;
  const bottom = 100 - detail.y - detail.height;

  return (
    <Tag
      {...props}
      className={[
        "group/crop relative isolate block",
        "[--hui-go:0] data-[hui-on]:[--hui-go:1]",
        "[-webkit-tap-highlight-color:transparent]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the picture is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--hui-t": `${detail.y}%`,
          "--hui-r": `${right}%`,
          "--hui-b": `${bottom}%`,
          "--hui-l": `${detail.x}%`,
          ...style,
        } as React.CSSProperties
      }
    >
      <span
        ref={inner}
        className={[
          fill,
          "motion-safe:transition-[clip-path]",
          "motion-safe:[clip-path:inset(calc(var(--hui-t)*var(--hui-go))_calc(var(--hui-r)*var(--hui-go))_calc(var(--hui-b)*var(--hui-go))_calc(var(--hui-l)*var(--hui-go)))]",
          timing,
          "motion-reduce:[opacity:calc(1-var(--hui-go))] motion-reduce:[transition:opacity_200ms_ease]",
        ].join(" ")}
      >
        {picture}
      </span>
      {/* Only for reduced motion: the detail, which stays while the rest of the picture fades. */}
      <span
        aria-hidden="true"
        className={`${fill} -z-10 motion-safe:hidden [clip-path:inset(var(--hui-t)_var(--hui-r)_var(--hui-b)_var(--hui-l))]`}
      >
        {picture}
      </span>
      {children != null && (
        <span className="absolute inset-0 -z-20 block [opacity:var(--hui-go)] [transition:opacity_200ms_ease]">
          {children}
        </span>
      )}
      {(
        [
          ["var(--hui-l)", "var(--hui-t)", "-left-1.5 -top-1.5 border-l-[1.5px] border-t-[1.5px]"],
          ["-1*var(--hui-r)", "var(--hui-t)", "-right-1.5 -top-1.5 border-r-[1.5px] border-t-[1.5px]"],
          ["var(--hui-l)", "-1*var(--hui-b)", "-bottom-1.5 -left-1.5 border-b-[1.5px] border-l-[1.5px]"],
          ["-1*var(--hui-r)", "-1*var(--hui-b)", "-bottom-1.5 -right-1.5 border-b-[1.5px] border-r-[1.5px]"],
        ] as const
      ).map(([x, y, corner]) => (
        <span
          key={corner}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 block motion-safe:transition-transform ${timing} [transform:translate(calc(var(--hui-x)*var(--hui-go)),calc(var(--hui-y)*var(--hui-go)))] motion-reduce:[transform:translate(calc(var(--hui-x)),calc(var(--hui-y)))] ${markClassName}`}
          style={{ "--hui-x": x, "--hui-y": y } as React.CSSProperties}
        >
          <span
            className={`${mark} ${corner} [opacity:var(--hui-go)] [transition:opacity_160ms_ease]`}
          />
        </span>
      ))}
    </Tag>
  );
}
