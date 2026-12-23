# Scope

**v1 is live: 12 effects, all served from `hoverui.com` (checked 2026-12-23).** The list was
frozen on 2026-07-25 until that happened, because previous attempts at this project died by
expanding scope mid-build. The freeze did its job and is lifted. The v1 entries stay
binding: they are what each shipped effect is reviewed against.

**v2 is under way: the first batch of four is approved.** See [v2](#v2) for the batch, the
remaining candidates, and what has to happen before one can be built.

Every effect carries an **Intent** and a **Not this**. Both are binding. A slug alone is
a category, not a design — "liquid fill" describes a thousand different effects, and an
agent handed only the slug will build the median one. The Intent says which of the
thousand. The Not this names the median so it can be avoided on purpose.

---

# v1 — live

## Buttons

### 1. `magnetic-button` — built
The button has mass and is faintly attracted to the cursor. The pull is small enough to
read as physics rather than as a trick, and the moment that sells it is the *release* —
the overshoot on the way back is where the personality lives.
**Not this:** a button that snaps to the cursor position, or travels far enough that the
click target stops matching what the eye sees.

### 2. `liquid-fill-button`
Colour floods in from the exact edge the cursor crossed, so the button feels poured into
from wherever you touched it. Directional truth is the entire effect — the fill origin
must track the real entry point.
**Not this:** a centre-out radial, or a fill that always starts from the left regardless
of approach.
*Technique:* radial-gradient position driven by two CSS vars, set once on pointer enter.

### 3. `border-trace-button`
A single point of light completes exactly one lap of the border and settles into a steady
low glow. It should read as a circuit energising, then holding.
**Not this:** a light that loops continuously for as long as you hover — that reads as a
loading state, and loading states make people wait.
*Technique:* `conic-gradient` + mask, `css` keyframes for the lap, transition for the settle.

### 4. `scramble-button`
The label *decodes* rather than shuffles — characters resolve left to right over roughly
400ms so the eye can follow a wavefront across the word.
**Not this:** every character cycling randomly at once, which reads as noise and makes
the label unreadable for the whole duration.
*Technique:* JS character cycling on a ref. Reduced motion jumps straight to final text.

---

## Cards

### 5. `spotlight-card`
A soft light sits just beneath the surface and follows the cursor with slight lag,
lifting the border and a faint texture as it passes. The card should feel lit from
within.
**Not this:** a hard bright circle tracking the cursor exactly — that reads as a torch
held over paper, not as a material that responds.
*Technique:* two CSS vars, no re-render, large radius and low alpha.

### 6. `tilt-card`
Rotation capped at 8 degrees, with a specular sheen that moves *opposite* the tilt. The
card should feel like a physical panel behind glass.
**Not this:** 15-20 degrees of rotation with a flat highlight. Aggressive tilt is the
single most dated effect on this list and it is dated because it ignores how light works.

### 7. `reveal-card`
The image recedes — scales down slightly and desaturates — while the caption rises into
the space it vacated. One thing leaves so another can arrive; the exchange *is* the
effect.
**Not this:** a caption fading in on top of the image. Nothing moved out of the way, so
nothing feels caused.

### 8. `chase-border-card`
A gradient border rotates only while hovered, and eases to a stop on leave rather than
cutting. Slow enough that it reads as expensive.
**Not this:** a fast multi-hue spin. Speed and saturation are what separate this from
every AI-generated landing page of the last two years.
*Technique:* `css` keyframes on an angle var; pause and ease-out on leave.

---

## Text & links

### 9. `stagger-text`
Letters lift in a 35ms wavefront, so the word reads as a physical row of keys being
depressed in sequence. It must stay legible at every frame.
**Not this:** letters flying in from off-screen or rotating in 3D. The word is already
there; hover animates its state, not its arrival.

### 10. `draw-underline`
The underline draws from the side the cursor entered and retracts toward the side it
left. The direction carries real information about your movement.
**Not this:** always drawing left to right. It costs four lines to do properly and it is
immediately felt even by people who cannot say why.
*Technique:* `scaleX` with `transform-origin` flipped on enter and leave.

### 11. `blur-swap-link`
The label defocuses out as the replacement focuses in — a camera rack focus, not a
crossfade. Both states occupy identical space so no layout shifts.
**Not this:** an opacity crossfade with a blur filter bolted on. The blur must lead the
opacity, or it reads as a fade with an artifact.

### 12. `slide-marquee-link`
The label slides up and out while its duplicate arrives from below, pixel-exact, so it
reads as one continuous strip moving past a window.
**Not this:** two independently animated spans. If the timing or offset is off by even a
pixel the illusion collapses and it looks broken rather than stylish.

---

# v2

An effect may be built only when it is listed under **Approved** with an Intent and a Not
this. A candidate is an idea, not permission. Approve a batch of up to four, build it one
effect at a time, and treat the batch as read-only until it is live — the same
counter-measure as v1, at a smaller size.

Slugs are permanent once published (`docs/REGISTRY.md`), so settle the name at approval.

## Approved

Batch 1, approved 2026-12-23. Read-only until all four are live. It also approves a fourth
group, **Lists**: effects where hovering one item affects the set.

### 13. `glide-highlight`
One highlight belongs to the whole set and travels to whichever item you point at. The edge
facing the destination leaves first and the other catches up, so the shape stretches across
the gap and then gathers itself. The gathering is the moment that sells it. When the cursor
leaves, it goes home to the current item.
**Not this:** a background that fades in on each item, or a rigid pill that slides at a
constant width.
*Technique:* two nested `clip-path` insets, one per edge, on different timings.

### 14. `peek-link`
An image rides just off the cursor like a card held by its edge. It leans against the
direction of travel in proportion to speed, and swings upright when the hand stops.
**Not this:** a tooltip with a picture in it, fixed in place, or an image glued rigidly to
the pointer.
*Technique:* one element carries the lagging position, a nested one the lean.

### 15. `lens-card`
Two images of the same thing in perfect register, and a soft-edged lens that shows the
second through the first. The lens is a resident of the card: it waits small at its own spot,
opens as it comes to the cursor, and drifts home on release.
**Not this:** a hard circle glued to the cursor, or a second image that moves with the lens
rather than staying registered with the first.
*Technique:* a masked window translated one way and its contents translated back.

### 16. `relay-arrow-button`
A handoff. The arrow leaves through the corner it points at, and a beat later its twin comes
in from the corner behind it. The beat is the effect: for a moment the window is nearly empty.
**Not this:** an arrow nudged a few pixels to the right, or two arrows moving as one strip,
which is `slide-marquee-link` on a diagonal.

## Candidates

Drafted 2026-12-23, before references were collected. Any of these can be renamed, merged,
replaced or dropped. The order is a suggestion.

| # | Slug | Group | Idea | Not this |
|---|---|---|---|---|
| 1 | `row-flood` | list | A row fills from the top or bottom edge the cursor crossed, then drains out the exit side | Always filling from the left |
| 2 | `sibling-recede` | list | Neighbours step back by distance, so the hovered item wins without changing | Dimming every neighbour equally |
| 3 | `dock-swell` | list | Icons or logos swell in a smooth falloff around the cursor | A macOS dock copy that shifts layout |
| 4 | `fan-stack` | card | A photo stack fans open from the side the cursor entered | Random rotation |

**The gap these aim at:** every v1 effect acts on one element alone. Nothing covers a set of
items where hovering one affects its neighbours, and only `reveal-card` is about an image.

---

## Cut

Effects abandoned at the 90-minute mark. Recording them here is what makes cutting feel
like progress instead of failure.

| Slug | Why cut | Replaced by |
|---|---|---|
| — | — | — |

## Explicitly not in scope

This held for v1 and holds for v2. Do not build these. Every one of them is how a previous attempt died.

- Vertical categories: marketing, ecommerce, SaaS, dashboard, blocks, sections, templates
- npm package (`npm i hoverui`) — the registry JSON *is* the distribution
- MDX docs site, search, sidebar navigation, versioned docs
- Playground, live code editor, prop controls, theme customiser
- Figma file, design tokens export
- Pro tier, licensing, payments, accounts
- Framework ports (Vue, Svelte, Astro)
- Any effect requiring a runtime dependency
- Any component whose value is markup rather than hover behaviour

## Definition of done for v1

The first item is met. Progress on the rest is tracked in `TASKS.md`.

- 12 effects live at `hoverui.com`, each installable from a clean project in one command
- Every effect matches its Intent and avoids its Not this
- Every effect passes `docs/MOTION.md`
- Single-page landing + gallery, no docs framework
- One stranger has installed it

Stars are not the metric. One stranger's install is the metric.
