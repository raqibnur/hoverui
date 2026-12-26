"use client";

import * as React from "react";

type SlideMarqueeLinkProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** The label, on one line. A string, because its letters are drawn one by one. */
  children: string;
  /** Classes for the copy that arrives: a colour of its own, for instance. */
  arriveClassName?: string;
};

/** By what a reader would call a letter, so an accent or an emoji is not taken apart. */
const letters = (text: string) =>
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment)
    : Array.from(text);

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** How long a tap keeps it over: the last letter in, and a moment to see where it landed. */
const holdFor = (label: string) => 690 + 26 * (letters(label).length - 1);

/**
 * Technique (G5, G12).
 *
 * Every letter is a strip with two copies of itself, one above the other, and the strip moves up
 * by half its own height. Half of it is exactly one copy at any size or font, so the copies
 * cannot come apart: they are one moving part. Nothing is measured.
 *
 * Each strip sets off a moment after the one before it, so the label turns over as a wave. Moved
 * all at once it is over before the eye has found it, and since it ends on the same word it
 * looks as if nothing happened.
 *
 * It goes back as the same wave. Leave in the middle of it and the later letters wait their turn
 * as they are, for up to 26ms each, which is the cost of that.
 *
 * The window clips with `clip-path` and not `overflow`, which would let find-in-page scroll the
 * second copy into view and would move the label off the baseline of its sentence. It has to be
 * an inner box, or it would clip the focus outline too. Its edges are softened, so letters roll
 * out of sight. The line height is held at 1.35 or the window would cut through descenders.
 *
 * The letters are generated content: they cannot be found, selected or read twice, and the one
 * real copy of the label is the `sr-only` one. Set letter by letter, it is not for
 * scripts whose letters join.
 *
 * G8: at rest it is the label. On touch a press rolls it over and back. G9: the arrived state can
 * look the same as rest, so it is never the focus indicator: the label draws an outline when it
 * is itself focusable, and a link around it has to show its own. G10: under reduced motion the
 * strips stay still and only the colour changes.
 */
export function SlideMarqueeLink({
  children,
  arriveClassName,
  className,
  ...props
}: SlideMarqueeLinkProps) {
  /**
   * G8: a finger has no hover, so on touch a press sets `data-hui-press` and the classes
   * below treat it as arrival. A quick tap still gets all of it, a scroll cancels it, and it
   * always clears itself. The host is found through its child, so a ref passed to this
   * component is left alone.
   */
  const inner = React.useRef<HTMLSpanElement>(null);
  /** Kept to one side, so a label that changes on tap does not cut its own effect short. */
  const label = React.useRef(children);
  React.useEffect(() => {
    label.current = children;
  }, [children]);
  React.useEffect(() => {
    const host = inner.current?.parentElement;
    if (!host) return;
    // The link or button around the label, as in the rules below, or the label itself.
    const control =
      host.closest<HTMLElement>("a,button,[role=button],summary") ?? host;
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
      step = window.setTimeout(rest, holdFor(label.current) - (performance.now() - playedAt));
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
    <span
      {...props}
      className={[
        "inline-block whitespace-nowrap",
        "[--hui-slide:0] [--hui-duration:420ms]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
        // G7: hover with a fine pointer only, on the label or on the link around it. The long
        // form is for the link, because a hover inside an arbitrary variant gets no
        // (hover: hover) from Tailwind.
        "pointer-fine:hover:[--hui-slide:1]",
        "[@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-slide:1]",
        // G8 and G9: a finger, and the keyboard.
        "data-[hui-press]:[--hui-slide:1]",
        "focus-visible:[--hui-slide:1]",
        "[:is(a,button,[role=button],summary):focus-visible_&]:[--hui-slide:1]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        ref={inner}
        aria-hidden="true"
        className="block [clip-path:inset(0)] [mask-image:linear-gradient(transparent,#000_9%,#000_91%,transparent)] [&&]:leading-[1.35]"
      >
        {letters(children).map((letter, i) => (
          <span key={i} className="relative inline-block whitespace-pre align-top">
            {/* In the flow, so that the letter keeps its width and the window its height. */}
            <span data-hui-letter={letter} className="invisible before:[content:attr(data-hui-letter)]" />
            <span
              className="absolute left-0 top-0 block motion-safe:[transform:translateY(calc(var(--hui-slide)*-50%))]"
              style={{
                transition: `transform var(--hui-duration) cubic-bezier(0.32, 0.72, 0, 1) ${i * 26}ms`,
              }}
            >
              <span
                data-hui-letter={letter}
                className="block before:[content:attr(data-hui-letter)] motion-reduce:[opacity:calc(1-var(--hui-slide))]"
              />
              <span
                data-hui-letter={letter}
                className={`block before:[content:attr(data-hui-letter)] motion-reduce:absolute motion-reduce:left-0 motion-reduce:top-0 motion-reduce:[opacity:var(--hui-slide)] ${arriveClassName ?? ""}`}
              />
            </span>
          </span>
        ))}
      </span>
      {/* The accessible name, and the only copy that can be found or selected. */}
      <span className="sr-only">{children}</span>
    </span>
  );
}
