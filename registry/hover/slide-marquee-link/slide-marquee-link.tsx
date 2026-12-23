"use client";

import * as React from "react";

type SlideMarqueeLinkProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /**
   * The label. A string, because the visible copies are drawn as generated content read
   * from a data attribute rather than as text nodes — see the note on leaks below. An empty
   * string gives every copy a zero-height line box and collapses the window, so pass one.
   */
  children: string;
};

/**
 * How long a finger has to stay before the effect answers. Every scroll that starts on it
 * begins as a press, and without this each one would set it off.
 */
const PRESS_WAIT_MS = 70;
/** One whole slide. */
const PRESS_HOLD_MS = 240;

/**
 * Technique — the movement is all CSS. The only JavaScript is for touch, where there is no
 * hover to set it off.
 *
 * SCOPE §12's "Not this" is two independently animated spans, and it is right that the
 * illusion collapses if they disagree by a pixel. So there are not two animated things
 * here: there is ONE strip carrying both copies, and it moves by -50% of its own height.
 *
 * That percentage is what makes it exact rather than merely careful. The strip holds
 * exactly two copies of one string set in one face at one size, so half its height IS one
 * copy's height, whatever that turns out to be — small type, display type, a font that
 * fails to load and falls back, a fractional device pixel ratio, a consumer's own
 * line-height (which every copy inherits equally, since none can be reached without the
 * others). Nothing is measured and there is no second value to keep in step, so there is no
 * arithmetic that can drift. The copies cannot desynchronise because they are not two
 * moving parts; they are one.
 *
 * The window is sized by a fourth copy sitting in normal flow, hidden: the strip is out of
 * flow and cannot size its own container, and hard-coding a line height here would be the
 * pixel that breaks it.
 *
 * CLIPPING — `clip-path: inset(0)`, not an overflow value. `overflow: hidden` makes the
 * window a scroll container with the strip's second copy outside its scrollport:
 * find-in-page reaches that copy, the browser scrolls the window to it, `scrollTop` sticks
 * at one line height, and the link then rests showing copy 2 while hovering slides it to
 * blank — broken until reload. Measured before the change: `scrollHeight` 40 against
 * `clientHeight` 20, and a forced scroll stuck.
 *
 * `overflow: clip` fixes the scrolling but not the second-order cost: any non-visible
 * overflow moves an inline-block's baseline to its bottom margin edge, which then needs
 * `vertical-align: bottom` to patch — and that patch aligns box bottoms, so with a leading
 * floor the component sits off the baseline of whatever sentence it is set in, by more as
 * the surrounding leading grows. For a component filed under Text & links, sitting off the
 * baseline in a paragraph is the same pixel SCOPE §12 says the illusion cannot afford.
 * `clip-path` on an inner wrapper clips descendants identically, including the out-of-flow
 * strip, and leaves the host's baseline alone. It has to be the inner wrapper rather than
 * the host: `clip-path` clips the element's own painting too, so on the host it would eat
 * the focus outline below and any ring a consumer passes in, and its `inset(0)` resolves
 * against the border box rather than the padding box, putting a consumer's border inside
 * the clip for the strip to paint over.
 *
 * LEADING — the window is one line box tall and it clips, so that line box has to be at
 * least as tall as the face's ink box or ascenders and descenders are cut at rest, before
 * any hover. Tailwind's display sizes ship `line-height: 1`, well inside a typical ~1.2em
 * ink box, so this floor is the default path for the display-scale link this effect is for,
 * not a defensive edge case. Doubled to (0,2,0): as a bare utility it ties with a
 * consumer's own `leading-*` and the winner falls to Tailwind's emit order (G16). If a
 * consumer does override it, `-50%` still holds exactly — the ruler and both copies inherit
 * the same value — so what breaks is legibility, not the illusion.
 *
 * LEAKS — the two visible copies are generated content, not text. `aria-hidden` governs the
 * accessibility tree and `user-select` governs dragging, but neither governs find-in-page:
 * as text nodes, one visible word reported three matches, two of them at positions nobody
 * can see. Generated content is neither findable nor selectable, which fixes both.
 *
 * It IS in the accessibility tree, though — the accname spec folds ::before and ::after
 * into the computed name — so the `aria-hidden` on the ruler and on the strip is doing real
 * work and has to stay. Drop it and the link announces its label four times. What makes the
 * `sr-only` copy the single accessible name is that attribute, not the choice of generated
 * content.
 *
 * The outline below is on the host, outside the clip, for the reason spelled out at the
 * window: anything painted by the clipped element itself is clipped with it.
 *
 * G12 — `transform` only. G13 — no `will-change`, nothing paints through an effect layer.
 *
 * G10 — reduced motion holds the strip still, and uniquely among these twelve that removes
 * the effect entirely rather than gently. That is correct here rather than a shortcut:
 * SCOPE §12 specifies the arriving copy as the label's own *duplicate*, so both copies read
 * the same word. Nothing is disclosed by the exchange, nothing is hidden without it, and
 * the label is legible throughout. There is no information under the movement to keep.
 *
 * G9 — the arrived state is pixel-identical to rest (same word, same position), and
 * `motion-reduce` pins the slide off, so the motion can never BE the focus indicator. Where
 * this component is itself the focusable element it therefore draws its own outline, below.
 *
 * Where it is a decoration inside someone else's link — the ordinary case, and the one the
 * ancestor rules exist for — that link owns its focus state and this component neither
 * draws nor suppresses one. It does not silently rely on the browser default either: the
 * registry description tells installers plainly that the slide is not a focus indicator and
 * their control must show one.
 *
 * G8 — without hover the link rests showing the label, still, which is the finished state: a
 * marquee at rest is a word. On touch a press runs the slide.
 *
 * G6 — nothing appears from nothing; the arriving copy is already set and already full
 * size, waiting one line below the window.
 */
export function SlideMarqueeLink({ children, className, ...props }: SlideMarqueeLinkProps) {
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
    <span
      {...props}
      // The label for the generated-content copies below, carried as a data attribute and
      // read with attr() rather than as a custom property set from an inline style.
      //
      // That is a CSP decision, not a stylistic one. A `style-src` without 'unsafe-inline'
      // blocks inline style ATTRIBUTES — nonces do not apply to attributes, and
      // `style-src-attr` falls back to `style-src` — which is exactly the policy the
      // Next.js nonce recipe produces. Set this way, the property would never land,
      // `content: var(--hui-label)` would be invalid at computed-value time, `content`
      // would reset to none, all three copies would disappear, the in-flow ruler would have
      // no height, and the window would collapse to 0x0: an invisible, unclickable link.
      // attr() on a data attribute is exempt and cannot fail that way. It also removes the
      // escaping problem — JSON escapes are not CSS escapes, so a label containing a
      // newline or tab would have rendered as a literal "n" or "t" in the visible copies
      // while the accessible name stayed correct.
      data-hui-label={children}
      className={[
        // The window. Sized by the ruler, floored on leading, and clipped — see above.
        "inline-block",
        // Resting state, and the timing a leave uses.
        "[--hui-slide:0] [--hui-duration:400ms]",
        // Pointer trigger on the label itself. G7 — `pointer-fine` supplies (pointer: fine)
        // and Tailwind's hover variant supplies (hover: hover), so a tap
        // cannot latch it where touch is the main pointer. A touchscreen laptop with a mouse
        // matches both, so there a tap holds it until the next tap or move elsewhere.
        "pointer-fine:hover:[--hui-slide:1] pointer-fine:hover:[--hui-duration:240ms]",
        // G8 — a finger, on the label or on the link around it.
        "data-[hui-press]:[--hui-slide:1] data-[hui-press]:[--hui-duration:240ms]",
        // The host itself, when a consumer makes it focusable.
        "focus-visible:[--hui-slide:1] focus-visible:[--hui-duration:240ms]",
        // G9 — and when the host IS the focusable thing, it owes a visible state that does
        // not depend on the slide. The arrived state here is pixel-identical to rest, and
        // `motion-reduce` pins the slide off entirely, so the motion cannot be the focus
        // indicator. An outline rather than a border or a decoration: outlines draw outside
        // the border box, so the clip above cannot eat them, and it competes with nothing a
        // consumer puts on `className`.
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
        // The ordinary case: this sits inside a link or button with padding around it. The
        // media query is written out rather than left to `pointer-fine:`, because a literal
        // hover pseudo-class inside an arbitrary variant bypasses Tailwind's own wrapper, so
        // (hover: hover) would never be emitted and a pen — a fine pointer with no hover —
        // would latch the slide on tap (G7).
        "[@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-slide:1] [@media(hover:hover)_and_(pointer:fine)]:[:is(a,button,[role=button],summary):hover_&]:[--hui-duration:240ms]",
        // Keyboard, ungated by pointer since a keyboard has none to qualify. Scoped to the
        // same interactive ancestors as the hover rule, deliberately: an unscoped
        // focus-visible ancestor selector also matches a container focused programmatically
        // — a main with tabindex="-1" reached by a skip link, or an open dialog — which
        // would strand every instance inside it mid-slide.
        "[:is(a,button,[role=button],summary):focus-visible_&]:[--hui-slide:1] [:is(a,button,[role=button],summary):focus-visible_&]:[--hui-duration:240ms]",
        // G10 — quadrupled, and the count is not arbitrary: :is() takes the specificity of
        // its most specific argument, and [role=button] is an attribute selector, so the
        // ancestor rules reach (0,1,0)+(0,1,0)+(0,1,0) = (0,3,0). A tripled class would tie
        // and lose on source order; a media query adds none of its own (G16).
        "motion-reduce:[&&&&]:[--hui-duration:0ms] motion-reduce:[&&&&]:[--hui-slide:0]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/*
       * The window. The clip lives HERE and not on the host, and that is the whole reason
       * this wrapper exists.
       *
       * `clip-path` clips the element's OWN painting, not merely its descendants — which is
       * where it differs from `overflow`, and the difference is not visible to a
       * computed-style check: `getComputedStyle` reports `outline-width: 2px` whether or not
       * a single pixel of it is painted. On the host it therefore ate the host's focus
       * outline, and any ring or shadow a consumer passed through `className`, leaving the
       * standalone-focusable case with no focus state at all. `inset(0)` also resolves
       * against the BORDER box, so a consumer's border sat inside the clip and the strip
       * painted over it mid-slide.
       *
       * On a bare inner wrapper both problems go: it has no border, so its border box is the
       * line box, and the host is left free to paint an outline, a border and anything else
       * outside it.
       */}
      <span ref={inner} className="relative block [clip-path:inset(0)] [&&]:leading-[1.35]">
      {/*
       * The ruler. In normal flow so it gives the window exactly one line of height, drawn
       * as generated content so it is never found, read, or copied.
       */}
      <span aria-hidden="true" data-hui-label={children} className="invisible block before:[content:attr(data-hui-label)]" />

      {/*
       * The strip. One box, two copies, one movement. Out of flow so it cannot size the
       * window, pinned to the window's top edge so its first copy is the one on screen at
       * rest.
       */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0"
        style={{
          transform: "translateY(calc(var(--hui-slide) * -50%))",
          // G1 — the one property named. G2 — the project out-curve, and G4's asymmetry is
          // carried by the two durations on --hui-duration rather than by a second curve.
          //
          // Not the spring the release band's note pairs with. The leave runs -50% back to
          // 0%, so a spring would overshoot past 0% — driving the strip DOWN past rest and
          // exposing the blank above the first copy. There is no copy there to catch it, so
          // the illusion SCOPE §12 protects would break on every leave. This is the fourth
          // effect in this library to need an evenly-decaying decelerator the three project
          // curves do not offer, which is a question for docs/MOTION.md rather than a fifth
          // private workaround.
          transitionProperty: "transform",
          transitionDuration: "var(--hui-duration)",
          transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
        }}
      >
        <span data-hui-label={children} className="block before:[content:attr(data-hui-label)]" />
        <span data-hui-label={children} className="block before:[content:attr(data-hui-label)]" />
      </span>

      </span>

      {/*
       * The accessible name, and the only real text in the component: the one thing a screen
       * reader announces, find-in-page matches, and a drag copies.
       */}
      <span className="sr-only">{children}</span>
    </span>
  );
}
