# Motion quality gate

Sixteen gates, **G1-G16**. This numbering is canonical — `docs/FIXES.md` and
`.claude/agents/motion-reviewer.md` use the same identifiers, and every finding, comment,
and commit message must cite the `G` form. Never refer to a gate by position in a list.

Every effect passes all sixteen before it ships. This document is the reason someone picks
HoverUI over the fiftieth "awesome hover effects" collection — the effects are correct
under keyboard, touch, reduced motion, and interruption. Almost nobody bothers.

## Reference: easing

Built-in CSS easings are too weak; they read as unintentional.

```
--ease-out:    cubic-bezier(0.23, 1, 0.32, 1)     entering, responding to the cursor
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)    moving or morphing on screen
--ease-spring: cubic-bezier(0.34, 1.40, 0.64, 1)  releasing, slight overshoot
```

Colour and opacity: plain `ease` is fine. Continuous motion: `linear`.

## Reference: duration

| What | Duration |
|---|---|
| Cursor tracking (magnetic, spotlight, tilt) | 100-140ms |
| Enter transition (fill, underline, blur swap) | 180-260ms |
| Release / settle back to rest | 350-450ms with `--ease-spring` |
| Arrival played by scrolling to it (G8) | 350-450ms with `--ease-out`, or `--ease-spring` where an overshoot shows no gap or flip |
| Press feedback (`:active`) | 100-160ms |

---

## The gates

**G1 — `transition` names its properties.** `transition: all` is a bug. It animates layout
properties you didn't intend and destroys frame rate.

```
transition-[transform,opacity]      yes
transition-all                      no
```

**G2 — Easing comes from the three project curves.** Never `ease-in` on a hover effect: it
delays the first frame, which is the exact moment the user is watching. It feels sluggish
at any duration.

**G3 — Duration sits inside its band.** See the reference table above.

Seven effects take longer than these bands from end to end, by name, because each is a passage
and not a change of state. `border-trace-button` takes its lap in 920ms on
`cubic-bezier(0.4, 0.1, 0.4, 1)`, close to an even speed. `slide-marquee-link` rolls each letter
in 420ms on `cubic-bezier(0.32, 0.72, 0, 1)`, the same both ways, 26ms after the one before.
`blur-swap-link` keeps to the bands for each letter, 24ms apart. `drop-stat` lets its digits fall,
bounce and settle in about 2.2s, under gravity worked out in script. `weigh-card` drops things on
a scale and lets the pan and its display settle, in about 1.1s. `compass-card` lets
its needles wobble back for about 600ms, on springs worked out in script. `exploded-card` tips back and comes apart
in 560ms, and closes inside its band. All seven answer at once.

**G4 — Response is fast, settle is slow.** Asymmetry is deliberate. The user's action gets
an instant answer; the return to rest is where the effect earns its personality. Symmetric
timing reads as a CSS default.

**G5 — Transitions, not keyframes, for anything cursor-driven.** Keyframes restart from
frame zero when re-triggered, and a user sweeping across a grid re-triggers constantly.
Transitions retarget smoothly from wherever they are. Keyframes are only for genuinely
continuous motion that a transition cannot do.

**G6 — Nothing appears from nothing.** Start from `scale(0.96)` and `opacity: 0`, never
`scale(0)`. Objects in the real world do not pop into existence.

**G7 — Pointer work is gated on capability.** Touch devices fire hover on tap and then
*keep* it, stranding the effect. Fold reduced motion into the same check so the handler
never computes vars that CSS would only hide:

```ts
window.matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
)
```

That gate is for the cursor's path only. A finger gets its own, below, and never borrows
hover: its handlers check `event.pointerType === "touch"`. `:active` is not enough on its own.
A tap is over before the effect is, and iOS sets it at once, so a scroll sets it off too.

Known limit: on a touchscreen laptop with a mouse the media query matches, so an effect that
hovers in CSS alone can hold after a tap until the next tap or mouse move elsewhere.

**G8 — Every effect has a touch version and a touch resting state.** Both are decided
answers. The rest state must look finished and intentional on its own: a card whose caption
only exists on hover is broken on every phone. On top of it, pick the one way a finger can
play the effect:

| Type | When | Reference |
|---|---|---|
| Press | The effect answers one control | `row-flood`, or `relay-arrow-button` where CSS does the moving |
| Slide | The effect follows a position | `dock-swell` |
| Scroll | The effect is an arrival, or plays by itself with nothing for a finger to steer | `fan-stack` |

Whichever it is:

- Nothing stays on after the finger lifts, or after a scroll takes the touch over.
- A quick tap still plays the whole effect. A tap is often over in under 100ms.
- The page scrolls normally. A press waits 70ms before it answers, and a
  cancelled one never plays. A slide leaves vertical swipes to the page (`touch-action`).
  So a vertical list answers a press, not a slide. Set `touch-action` where the consumer's
  `style` can still win: inside a sideways scroller they need `auto`, and the description says so.
- A scroll plays once. If it starts by hiding something, it hides it only while it is off
  screen, and shows it the moment focus lands inside. All of it is over within five seconds
  (WCAG 2.2.2), however long the hover version runs.
- Links and buttons work on the first tap. Never call `preventDefault` to fit an effect in.
- Reduced motion applies to a finger too (G10).

An effect may keep only its resting state when a finger would cover it or it has nothing
left to show (`magnetic-button`, `peek-link`). Say so in the file.

**G9 — Keyboard parity.** A keyboard user has no cursor, so they get the effect's
*arrival* state, not its tracking: the fill completes, the underline draws, the card lifts
without tilt. Never leave `:focus-visible` with no visible change. It costs four lines and
it is the single most credible detail in the project.

**G10 — Reduced motion means gentler, not absent.** Remove movement, keep the information.
Opacity and colour transitions stay; transforms go. Where an effect carries meaning in its
motion (`scramble-button`), jump straight to the final state.

**G11 — `:active` responds.** Anything pressable scales to `0.97` on its own press-band
duration (G3). If the interface doesn't acknowledge the press, it feels dead.

**G12 — Compositor-only properties.** `transform`, `opacity`, `filter`, `clip-path`. Never
`width`, `height`, `top`, `left`, `margin`, or `box-shadow` spread.

One exception, named: `border-trace-button` animates `stroke-dashoffset`, because only a dash on
the button's own path runs at an even speed. It is one lap, on an area the size of a button.

Canvas, named: `electric-border-card` redraws a few hundred points a frame, because sparks have no
shape to transform. `cipher-card` does the same for its characters and dust. Both draw only while
live, and let go of the canvas at rest. `water-button` draws itself with WebGL,
because its outline is what moves. It keeps one still picture at rest, and every one on a page
shares one context. Its label is text, moved by a transform.
`compass-card` rewrites one SVG path for all its needles, because their length changes with their
slant, and stops when they have settled.
`crumpled-paper` draws its folded sheet with WebGL, because every facet has its own side to the
light. It draws only while it opens or shuts, and every sheet on a page shares one context. Opening
is a passage, and takes about a second and a half. G3's bands and G4's order do not apply: it opens
slower than it shuts.

**G13 — No permanent `will-change`.** It holds a compositor layer forever. Add it on
pointer enter and remove it on settle, or leave it out. Leaving it out is usually right.

**G14 — No React state per pointer event.** Write CSS custom properties directly on the
node with `el.style.setProperty()`. A `setState` on `pointermove` re-renders at 60-120Hz
and will drop frames on a mid-range Android. State is only for values that change at human
frequency, such as the G7 capability check.

**G15 — The effect matches its Intent.** Read the effect's **Intent** and **Not this** in
`SCOPE.md`. An effect that passes G1-G14 and still builds the median version of its
category is a failure — and it is the failure most likely to reach production, because
correctness is easy to verify and taste is not.

**G16 — Variant conflicts are resolved by specificity, not by order.** Tailwind variants
compile to selectors; the winner is decided by CSS specificity and stylesheet source
order, **not** by position in a `className` array or template string. `focus-visible:`
(two selector components) beats a bare utility regardless of which was written first, and
a media query such as `motion-reduce:` adds no specificity at all.

Consequences:

- Never add a class expecting it to win because it appears later in the array.
- A `motion-reduce:` rule cannot override a `focus-visible:` or `active:` rule on the same
  property. Reasserting it is dead code — delete it rather than leaving a comment claiming
  behaviour the CSS does not produce.
- When two variants genuinely compete for one property, state the winner explicitly in a
  comment, or restructure so they touch different properties.
- Consumers cannot reliably override our classes via `className` without `tailwind-merge`.
  That is the accepted cost of rule 2; document it, don't paper over it.

This gate exists because the failure is invisible: the code reads as if it works, and on
simple effects the conflicts happen to resolve favourably anyway.

---

## Review output format

One markdown table, one row per finding, citing the gate:

| Gate | Before | After | Why |
| --- | --- | --- | --- |
| G1 | `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | `all` animates layout |
| G2 | `ease-in` on fill | `var(--ease-out)` | delays the frame the user is watching |
| G9 | no `:focus-visible` branch | static arrival state | keyboard users have no cursor |

## Debugging

- Slow every transition to 5x and watch it. Timing errors are invisible at full speed.
- Sweep the cursor rapidly across a grid of the same effect. Anything that stutters,
  sticks, or restarts is using keyframes where it needs transitions (G5).
- For G16, open devtools and read the computed style. Do not reason about which class
  "should" win from the source.
- Test on a real phone over local IP. Check the resting state (G8), a quick tap, a long
  press, and a scroll that starts on the effect. None of them may strand it.
- Review it again the next morning. You will see things you cannot see today.
