"use client";

import * as React from "react";

type BlurSwapLinkProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** The label at rest, on one line. This is the real text, the one assistive technology reads. */
  children: string;
  /** The label that comes into focus. Hidden from assistive technology. */
  swap: string;
  /** Classes for the label that comes into focus: a colour of its own, for instance. */
  swapClassName?: string;
  /** How far out of focus a letter goes. In em, so it is the same effect at any size. */
  depth?: string;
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
/** How long a tap keeps the swap: its last letter in, and time to read it. */
const holdFor = (label: string) => 860 + 24 * (letters(label).length - 1);

/**
 * Technique (G4, G5, G12).
 *
 * The focus is pulled across the words: each letter goes soft and gives way to the one in its
 * place a moment after the letter before it. At any instant only two or three are out of focus
 * and the rest can be read. Blurring a whole phrase at once turns it into a smear.
 *
 * On every letter the optics and the opacity are a third of the exchange apart, and which one
 * leads depends on the direction. A letter that is leaving goes soft while it is still solid,
 * and one that is arriving is there while it is still soft. That is what makes it a change of
 * focus and not a cross-fade with a blur on it. Each delay is written in terms of `--hui-swap`,
 * which already holds the new state when the transition starts, so the lead changes sides with
 * the direction by itself.
 *
 * Both labels share one grid cell, so the box is the wider of the two and nothing moves. The
 * letters are generated content: they cannot be found, selected or read twice, and the one real
 * copy of the label is the `sr-only` one. At rest the letters on show have no filter (G13). The
 * ones waiting to arrive keep theirs, at an opacity of 0.
 *
 * It goes back as the same wave. Leave in the middle of it and the later letters wait their turn
 * as they are, for up to 24ms each, which is the cost of that.
 *
 * Set letter by letter, it is not for scripts whose letters join.
 *
 * G8: at rest it is the label, sharp. On touch a press runs the exchange, holds it long enough
 * to read, and goes back. G10: under reduced motion the labels change places at once.
 */
export function BlurSwapLink({
  children,
  swap,
  swapClassName,
  depth = "0.16em",
  className,
  ...props
}: BlurSwapLinkProps) {
  /**
   * G8: a finger has no hover, so on touch a press sets `data-hui-press` and the classes
   * below treat it as arrival. A quick tap still gets all of it, a scroll cancels it, and it
   * always clears itself. The host is found through its child, so a ref passed to this
   * component is left alone.
   */
  const inner = React.useRef<HTMLSpanElement>(null);
  /** Kept to one side, so a label that changes on tap does not cut its own effect short. */
  const label = React.useRef(swap);
  React.useEffect(() => {
    label.current = swap;
  }, [swap]);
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

  // Optics first while it is leaving, opacity first while it is arriving.
  const leads = "var(--hui-lead) * (1 - var(--hui-swap))";
  const follows = "var(--hui-lead) * var(--hui-swap)";

  const set = (label: string, optics: string, opacity: string) =>
    letters(label).map((letter, i) => {
      const at = `var(--hui-step) * ${i}`;
      return (
        <span
          key={i}
          data-hui-letter={letter}
          className="inline-block whitespace-pre before:[content:attr(data-hui-letter)]"
          style={{
            filter: optics === leads ? "var(--hui-out)" : "var(--hui-in)",
            opacity: optics === leads ? "calc(1 - var(--hui-swap))" : "var(--hui-swap)",
            transitionProperty: "filter, opacity",
            transitionDelay: `calc(${at} + ${optics}), calc(${at} + ${opacity})`,
            transitionDuration: `calc(var(--hui-duration) - ${optics}), calc(var(--hui-duration) - ${opacity})`,
            transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1), ease",
          }}
        />
      );
    });

  return (
    <span
      {...props}
      style={{ ...props.style, ["--hui-depth" as string]: depth }}
      className={[
        "inline-grid whitespace-nowrap",
        "[--hui-swap:0] [--hui-step:24ms] [--hui-duration:380ms] [--hui-lead:127ms] [--hui-out:none] [--hui-in:blur(var(--hui-depth))]",
        // G7: hover with a fine pointer only, on the label or on the link around it. The long
        // form is for the link, because a hover inside an arbitrary variant gets no
        // (hover: hover) from Tailwind.
        "pointer-fine:hover:[--hui-swap:1] pointer-fine:hover:[--hui-duration:260ms] pointer-fine:hover:[--hui-lead:87ms] pointer-fine:hover:[--hui-out:blur(var(--hui-depth))] pointer-fine:hover:[--hui-in:none]",
        "[@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-swap:1] [@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-duration:260ms] [@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-lead:87ms] [@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-out:blur(var(--hui-depth))] [@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-in:none]",
        // G8 and G9: a finger, and the keyboard.
        "data-[hui-press]:[--hui-swap:1] data-[hui-press]:[--hui-duration:260ms] data-[hui-press]:[--hui-lead:87ms] data-[hui-press]:[--hui-out:blur(var(--hui-depth))] data-[hui-press]:[--hui-in:none]",
        "focus-visible:[--hui-swap:1] focus-visible:[--hui-duration:260ms] focus-visible:[--hui-lead:87ms] focus-visible:[--hui-out:blur(var(--hui-depth))] focus-visible:[--hui-in:none]",
        "[:is(a,button,[role=button],summary):focus-visible_&]:[--hui-swap:1] [:is(a,button,[role=button],summary):focus-visible_&]:[--hui-duration:260ms] [:is(a,button,[role=button],summary):focus-visible_&]:[--hui-lead:87ms] [:is(a,button,[role=button],summary):focus-visible_&]:[--hui-out:blur(var(--hui-depth))] [:is(a,button,[role=button],summary):focus-visible_&]:[--hui-in:none]",
        // G10: four times, to outrank the rules for the link around it (G16).
        "motion-reduce:[&&&&]:[--hui-duration:0ms] motion-reduce:[&&&&]:[--hui-lead:0ms] motion-reduce:[&&&&]:[--hui-step:0ms]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span ref={inner} aria-hidden="true" className="col-start-1 row-start-1">
        {set(children, leads, follows)}
      </span>
      <span aria-hidden="true" className={`col-start-1 row-start-1 ${swapClassName ?? ""}`}>
        {set(swap, follows, leads)}
      </span>
      <span className="sr-only">{children}</span>
    </span>
  );
}
