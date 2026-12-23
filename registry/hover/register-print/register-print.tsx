"use client";

import * as React from "react";

type RegisterPrintProps = Omit<React.ComponentPropsWithoutRef<"a">, "children"> & {
  /**
   * The element to render. Pass `a` when the print is the link, so its own focus lines it up.
   * As a `div` it has no keyboard path, so use that only for a print that is not a control.
   */
  as?: "div" | "a";
  /** The picture: one opaque `img` or `svg`. It is rendered three times, once per ink. */
  children: React.ReactElement;
  /** How far the plates sit out of register, in px. */
  slip?: number;
};

/**
 * The three inks. Lightening the picture with one of these leaves a single channel of it in
 * that ink, and the three multiplied together are the original again.
 *
 * That only holds if an ink has none of the channel it leaves out. Browsers blend in the
 * screen's own colours, and on a wide-gamut screen sRGB's cyan has red in it, which turned
 * teal to mauve. Written in Display P3 they are pure there, and clip to pure in sRGB.
 *
 * `x`, `y` and `turn` are how each plate was laid down. They lean three different ways, so
 * no two inks agree until all of them do.
 */
const PLATES = [
  { ink: "color(display-p3 1 1 0)", x: 0.15, y: -1, turn: 0.3 },
  { ink: "color(display-p3 1 0 1)", x: 0.95, y: 0.6, turn: -0.35 },
  { ink: "color(display-p3 0 1 1)", x: -1, y: 0.5, turn: 0.45 },
];

/** Between one plate and the next. */
const STAGGER_MS = 40;
/** How much of the print should be on screen before it is lined up on touch. */
const IN_VIEW = 0.6;
/** One that stops short of that, being too tall or clipped, runs this long after it stops. */
const IN_VIEW_WAIT_MS = 500;

/**
 * Technique (G12, G16).
 *
 * The root sets `--hui-slip`, 1 out of register and 0 in it. Each plate works out its own
 * transform from that. Hover and focus are CSS alone. The only script is for touch: it holds
 * the plates apart until the print is scrolled to, or until something in it takes focus.
 *
 * A plate is the picture under a flat ink with `mix-blend-mode: lighten`, and the plates
 * multiply onto the paper. Works for any picture, with no filter and no prepared files.
 * The paper has to be light: multiplying onto a dark one leaves nothing to see.
 *
 * The plates run past the picture's edge when they are out, as real ones do. Padding on the
 * root is the paper's margin, and gives those edges somewhere to show.
 *
 * G8: where there is no hover it rests in register, which is the finished print, and the
 * plates come together once, the first time it is scrolled to. One already on screen when
 * the page loads is left alone: pulling it apart in front of someone only to mend it would
 * read as a fault.
 *
 * G10: under reduced motion it rests in register too, and hover and focus deepen the ink.
 */
export function RegisterPrint({
  as = "div",
  slip = 4,
  className,
  children,
  ...props
}: RegisterPrintProps) {
  // Narrowed so the spread type-checks. Both tags accept the anchor's attributes here.
  const Tag = as as "a";
  const root = React.useRef<HTMLAnchorElement>(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let waiting = false;
    let fallback: number | undefined;
    const align = () => {
      if (!waiting) return;
      waiting = false;
      observer.disconnect();
      window.clearTimeout(fallback);
      el.style.removeProperty("--hui-slip");
    };
    const observer = new IntersectionObserver(
      (entries) => {
        // Several can arrive at once on a busy page. Only the newest is still true.
        const entry = entries[entries.length - 1];
        if (!waiting) {
          if (entry.isIntersecting) return observer.disconnect();
          waiting = true;
          // At once, or a print scrolled to straight away would be seen coming apart first.
          el.style.setProperty("--hui-duration", "0ms");
          el.style.setProperty("--hui-deal", "0");
          el.style.setProperty("--hui-slip", "1");
          void el.offsetHeight;
          el.style.removeProperty("--hui-duration");
          el.style.removeProperty("--hui-deal");
        } else if (entry.intersectionRatio >= IN_VIEW) {
          align();
        } else {
          // Started again at each step, so it only runs out once the print stops moving, and
          // not at all if it has gone past.
          window.clearTimeout(fallback);
          if (entry.isIntersecting) fallback = window.setTimeout(align, IN_VIEW_WAIT_MS);
        }
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, IN_VIEW] },
    );
    observer.observe(el);
    // The waiting state is written inline, which no focus rule can outrank.
    el.addEventListener("focusin", align);

    return () => {
      observer.disconnect();
      el.removeEventListener("focusin", align);
      window.clearTimeout(fallback);
      el.style.removeProperty("--hui-slip");
    };
  }, []);

  return (
    <Tag
      {...props}
      ref={root}
      className={[
        "block bg-white [-webkit-tap-highlight-color:transparent]",
        // Out of register, and the timing for going there.
        `[--hui-slip:1] [--hui-ink:0.88] [--hui-duration:420ms] [--hui-ease:cubic-bezier(0.34,1.4,0.64,1)]`,
        // G7: hover carries (hover: hover) and pointer-fine the rest, so on a phone or tablet a
        // tap cannot latch it. On a laptop with a touchscreen one lasts until the next tap.
        "pointer-fine:hover:[--hui-slip:0] pointer-fine:hover:[--hui-ink:1] pointer-fine:hover:[--hui-duration:260ms] pointer-fine:hover:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        // G9: the same arrival for the keyboard.
        "focus-visible:[--hui-slip:0] focus-visible:[--hui-ink:1] focus-visible:[--hui-duration:260ms] focus-visible:[--hui-ease:cubic-bezier(0.23,1,0.32,1)]",
        // G8 and G10: in register where there is no hover, or where movement is declined.
        // Doubled so these outrank the resting value, since a media query adds nothing (G16).
        "[@media_not_all_and_(hover:hover)_and_(pointer:fine)]:[&&]:[--hui-slip:0] [@media_not_all_and_(hover:hover)_and_(pointer:fine)]:[&&]:[--hui-ink:1]",
        "motion-reduce:[&&]:[--hui-slip:0]",
        "focus-visible:outline-none focus-visible:ring-2",
        // G11: only when the print is itself the pressable thing.
        as === "a"
          ? "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        ...props.style,
        // Pinned after the consumer's style: the inks multiply onto this paper and nothing
        // behind it, and are trimmed at its edge.
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
      }}
    >
      {/* The picture's place in the flow, with every plate laid in the same cell. */}
      <span className="grid size-full">
        {PLATES.map(({ ink, x, y, turn }, i) => (
          <span
            key={ink}
            aria-hidden={i === 0 ? undefined : true}
            className={[
              "relative isolate block size-full overflow-hidden *:block *:size-full *:object-cover",
              "[transform:translate(calc(var(--hui-slip)*var(--hui-x)),calc(var(--hui-slip)*var(--hui-y)))_rotate(calc(var(--hui-slip)*var(--hui-turn)))]",
              "[opacity:var(--hui-ink)]",
              "motion-reduce:[transition:opacity_200ms_ease]",
              "motion-safe:[transition:transform_var(--hui-duration)_var(--hui-ease)_calc(var(--hui-deal,1)*var(--hui-wait)),opacity_var(--hui-duration)_ease]",
            ].join(" ")}
            style={
              {
                gridArea: "1 / 1",
                mixBlendMode: "multiply",
                "--hui-x": `${x * slip}px`,
                "--hui-y": `${y * slip}px`,
                "--hui-turn": `${turn}deg`,
                "--hui-wait": `${i * STAGGER_MS}ms`,
              } as React.CSSProperties
            }
          >
            {children}
            <span
              aria-hidden="true"
              className="absolute inset-0"
              style={{ background: ink, mixBlendMode: "lighten" }}
            />
          </span>
        ))}
      </span>
    </Tag>
  );
}
