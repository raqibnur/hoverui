# Scope

**v1 is live: 12 effects, all served from `hoverui.com` (checked 2026-12-23).** The list was
frozen on 2026-07-25 until that happened, because previous attempts at this project died by
expanding scope mid-build. The freeze did its job and is lifted. The v1 entries stay
binding: they are what each shipped effect is reviewed against.

**v2 is under way: batches 1 to 8 are live.** See [v2](#v2) for all eight, and for what
has to happen before anything else can be built. New effects were paused on 2026-12-25
while the previews were redesigned, and started again on 2026-12-26 with `full-quote-card`.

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
A single point of light completes exactly one lap of the border, from where the cursor came
in, drawing the line behind it, and settles into a steady low glow. It should read as a circuit energising, then holding.
**Not this:** a light that loops continuously for as long as you hover — that reads as a
loading state, and loading states make people wait.
*Technique:* an SVG path of the button's own edge, drawn with `stroke-dashoffset`, all transitions.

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

### 6. `cipher-card`
The cursor is a scanner. To its left the card is a card; to its right it is only characters. The
line between them crumbles and lets go of a little dust, and on leave the card is put together
again.
**Not this:** a scan that runs by itself, or a card that scrambles all at once. The place where
one becomes the other is the effect, and the visitor holds it.
*Technique:* the card is cut with `clip-path`; the code, the edge and the dust are on one canvas.
*Took the place of `tilt-card` on 2026-12-25, see Retired.*

### 7. `weigh-card`
Things wait above a kitchen scale. On hover they drop onto the pan one by one, the pan dips, the
display runs up past their weight and settles on it, and the button turns into the price.
**Not this:** a number that counts up by a timer. The display reads how far down the pan is, so
the weight is caused by what landed.
*Technique:* one spring for the pan, and a fall for each thing, worked out in one loop.
*Took the place of `reveal-card` on 2026-12-27, see Retired.*

### 8. `electric-border-card`
A live wire round the card. Current strikes the edge where the cursor crosses it, runs both
ways until it meets itself, crackles while the cursor stays, and drains out where it leaves.
**Not this:** a border that sparks all the time with nobody there, or an even wobble. Most of
the line is quiet, a few stretches flare, and at rest it is a plain thin line.
*Technique:* jagged lines on a canvas from one-dimensional noise, drawn only while live.
*Took the place of `chase-border-card` on 2026-12-25, see Retired.*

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
crossfade — and the focus is pulled across it letter by letter, so most of it can be read. Both states occupy identical space so no layout shifts.
**Not this:** an opacity crossfade with a blur filter bolted on. The blur must lead the
opacity, or it reads as a fade with an artifact.

### 12. `slide-marquee-link`
The label rolls up and out letter by letter while its duplicate arrives from below,
pixel-exact, so a wave runs along it past one window.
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

Batch 1, approved 2026-12-23 and live the same day. It also approved a fourth group, **Lists**: effects where hovering one item affects the set.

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

### 15. `analyzer-card`
A target closes on the cursor, follows it, and names what it is over. The readout beside it gives
how sure it is, where the cursor is, and a figure for each part of the picture, and small square
marks are left behind.
**Not this:** figures that flicker at random, or a target that moves by itself. Every number is
worked out from where the cursor is.
*Technique:* the parts carry `data-read`, are measured as the cursor comes in, and fade with distance.
*Took the place of `lens-card` on 2026-12-27, see Retired.*

### 16. `relay-arrow-button`
A handoff. The arrow leaves through the corner it points at, and a beat later its twin comes
in from the corner behind it. The beat is the effect: for a moment the window is nearly empty.
**Not this:** an arrow nudged a few pixels to the right, or two arrows moving as one strip,
which is `slide-marquee-link` on a diagonal.

Batch 2, approved 2026-12-23 and live the same day.

### 17. `row-flood`
A row fills from the edge the cursor crossed and drains through the edge it leaves by, so
running down a list pours one level of colour from row to row. The text changes colour
exactly at the waterline, not when the row does.
**Not this:** a background that always wipes in from the left, or text that cross-fades to
its new colour while the fill is somewhere else.
*Technique:* a second copy of the row in the flood's colours, revealed with `clip-path`.

### 18. `sibling-recede`
The item you point at does nothing. Everything else steps back, further the further away it
is, in a ripple that starts beside the cursor. The set bends around your choice, as if it
were laid over a curve.
**Not this:** every other item dimmed by the same amount, or the hovered item growing.
*Technique:* scale and opacity per item, from its measured distance to the chosen one.

### 19. `dock-swell`
A swell passes under a row and follows the cursor. The row keeps its width: whatever the near
items gain, the far ones give up, so the two ends never move.
**Not this:** a copy of the macOS dock, which grows, pushes its ends outward and shifts the
layout around it.
*Technique:* a bell curve of scale, normalised to the row's own width, applied as transforms.

### 20. `fan-stack`
A neat stack of prints opens like a hand of cards. The front print stays on the side the
cursor came from and the rest are dealt away from it, one just after another. On leave they
are squared up together, on the spring.
**Not this:** prints thrown to random angles, or a fan that always opens the same way.
*Technique:* one direction variable set on entry; each print derives its place from it.

Batch 3, approved 2026-12-23 and live the same day. It also approves a fifth
group, **Images**: effects where the picture itself is what responds.

### 21. `scrub-image`
Crossing the image runs through its frames, the way a thumb runs down a flipbook. The hand is
the playhead. The moment that sells it is letting go: the frames riffle back to where they
started, every one of them shown on the way.
**Not this:** an autoplaying slideshow, or two pictures crossfading.
*Technique:* stacked frames, one opaque; a playhead moved in `requestAnimationFrame`.

### 22. `register-print`
A picture printed in three inks, with the plates slightly out of line. They slide into
register one after another, and at the last one the picture snaps true. It should feel like
relief.
**Not this:** a glitch or an RGB-split shake. Nothing jitters, and the misprint is the resting
state rather than the effect.
*Technique:* each plate is the picture under a flat ink on `lighten`; the plates multiply.

### 23. `tear-ticket`
The stub tears along its perforation, from the end nearer the cursor, and hangs by the other.
The gap is a wedge, because one end is still attached.
**Not this:** two halves sliding apart, or a tear that always starts at the top.
*Technique:* one rotation about whichever corner is still attached; the holes are a mask.

### 24. `plucked-list`
The dividers are strings. One bends with the cursor as it is crossed, slips off, and rings to
rest. Sweeping down the list strums it.
**Not this:** a line that changes colour, or one that wobbles by itself.
*Technique:* two halves of a line, each given a matrix that joins them at the cursor.

Batch 4, approved 2026-12-23 and live the same day. It also approves a sixth
group, **Numbers**: effects where the figure is what responds.

### 25. `door-button`
The face of the button slides apart like two doors, cutting its label down the middle, and a
second label is standing behind. It was there all along, which is why it never moves.
**Not this:** two labels crossfading, or a second label that slides in with the doors.
*Technique:* two copies of the face, each clipped to one half and moved by a transform.

### 26. `sundial-card`
The cursor is the sun. Things stand on the card and only their shadows move, each falling away
from its own foot, so with the sun among them they point outwards in every direction.
**Not this:** a glow that follows the cursor, or one drop shadow shared by the whole card.
*Technique:* each shadow is the thing itself, blacked out and laid down about its foot.

### 27. `cut-word`
A blade goes through the word. The halves part and slip a little past each other, and there is
a small line inside, uncovered by the gap.
**Not this:** a random glitch slice, or a line that fades in over the word.
*Technique:* two clipped copies of the word; the line is clipped to the gap on the same timing.

### 28. `tumbler-price`
A price on number wheels. Each digit rolls the shortest way round to the new one, so 9 to 0 is
one step on, and the units go first.
**Not this:** counting up from zero, or every wheel spinning the same way.
*Technique:* a strip per digit holding only the figures it passes, moved by one transform.

Batch 5, approved 2026-12-23 and live the next day.

### 29. `gauge-stat`
A needle rests on its peg. It swings to the value, runs past it and comes back, the way a real
one does because it has weight. The figure is always printed; a mark shows where it will land.
**Not this:** a progress bar filling, or a number counting up.
*Technique:* one rotation worked out from a variable, on the spring.

### 30. `avatar-part`
A row of overlapping faces gives way like a crowd: the neighbours step aside by exactly what
hides the one you point at, those further out bunch up, and the face itself never moves.
**Not this:** the hovered face jumping up or growing.
*Technique:* the overlap on each side is measured, and passed on in shrinking shares.

### 31. `file-drawer`
A finger flicking through a drawer. The file you point at comes up, and those in front of it
tip towards you about their bottom edge, each less than the last. Those behind stay put.
**Not this:** every item lifting the same way.
*Technique:* a rise on one item, and a rotation in perspective on the ones in front.

### 32. `echo-text`
Outlines of the word are stacked behind it. They trail out on the far side from the cursor, the
near ones covering the far ones, and swing across as it crosses.
**Not this:** a blurred drop shadow.
*Technique:* outlined copies filled with the paper colour, each moved a step further.

Batch 6, approved and live on 2026-12-24.

### 33. `peel-button`
A sticker somebody has started to pick at. The corner nearest the cursor folds back on itself,
shows its paler back, and uncovers a colour. The tip of the fold is the button's own corner.
**Not this:** always the same corner, or a triangle that only changes colour.
*Technique:* a diagonal cut, and the button's shape mirrored in it.

### 34. `hinge-card`
A cover, opened just enough to look in. The edge that lifts is on the side you came in by, and the
hinge is on the other. For one figure up front with more behind it, such as a room and the weather
outside.
**Not this:** a 180-degree flip.
*Technique:* one rotation in perspective, with the hinge chosen on the way in.

### 35. `louvre-image`
A billboard made of slats. They turn over one after another from the side you came in by, and
the picture on their backs is a second one.
**Not this:** bars that only fade.
*Technique:* each slat is a window on both pictures, back to back, turned half way round.

### 36. `sag-text`
The word is a string held at both ends. It gives where the cursor leans on it, least near the
ends, each letter leaning with the slope, and it springs back when let go.
**Not this:** letters jumping at random.
*Technique:* two quarter sine waves that meet at the cursor, and one transform a letter.

Batch 7, approved and live 2026-12-24.

### 37. `trade-places-button`
The icon and the label are on a turntable. Half a turn and each is where the other was, the
icon round the front and the label behind it.
**Not this:** an icon that slides in.
*Technique:* two boxes turned half way about one middle, with what they hold turned back.

### 38. `exploded-card`
What a card is made of. It lies flat and looks finished, then tips back and comes apart into thin
see-through layers, each with its name beside it, and closes into one card again.
**Not this:** a card that only tilts.
*Technique:* one transform a layer: the same turn for all, and a shift up or down by its place.

### 39. `crop-image`
A picture editor's crop. The edges close in on the one thing worth seeing, the photo does not
move at all, and the space they leave has something to say.
**Not this:** a scale-up in a fixed frame.
*Technique:* one clip, and corner marks moved by the same percentages.

### 40. `bracket-link`
The brackets start back to back in the middle of the word and are pushed out to its ends. The
word takes its colour from their passing, and they close on it.
**Not this:** brackets fading in at the ends.
*Technique:* a coloured copy clipped to the space between two brackets on the same timing.

Batch 8, approved and live 2026-12-25.

### 41. `halftone-button`
Ink through a print screen. The specks are there before anyone comes near, and they swell from
the side the cursor crossed until they run together into solid colour. No dot ever moves.
**Not this:** a wipe with a dot texture.
*Technique:* one scale a dot, its delay worked out from its place and the host's direction.

### 42. `compass-card`
Every needle has weight. The near ones snap to the cursor, the far ones come late and swing past
it, long close by and only dots far away, and when it goes the whole field wobbles back.
**Not this:** dots that light up nearby.
*Technique:* a damped spring a needle on its reach across and down, pulled harder the closer the
cursor is, and one path for all of them.

### 43. `depth-image`
*Hidden from the site on 2026-12-28, at the owner's wish. It still installs.*

You take a step to the side in front of a real scene. What you are looking at stays put, the
distance comes along with you, and the reeds in front go the other way.
**Not this:** zooming the whole photo.
*Technique:* one translate a layer, by its distance from the one that holds still.

### 44. `breathe-panels`
The row breathes in around one panel. The others give up room evenly, the gaps never change, and
every picture stays the size it was, seen through a narrower window.
**Not this:** animated widths.
*Technique:* two nested windows a panel, moved by transforms alone so that no edge slips.

## After the redesign

Approved 2026-12-26, when new effects started again.

### 45. `full-quote-card`
The short quote is honest. Open it and each of its words goes back to its place in everything the
person said, and the rest fills in around them. On a page it stands where customers speak.
**Not this:** a carousel, a "read more", or a second quote fading in over the first.
*Technique:* both versions are laid out at once, and the words travel between them on transforms.

### 46. `split-address`
The address comes apart where its pieces join, and the piece you point at says who or what it is.
For the last section of a page, where the one thing left to do is write.
**Not this:** a tooltip over the whole address, or a "copied!" button.
*Technique:* the chosen piece stays put and the rest step aside, so the cursor never loses it.

### 47. `crumpled-paper`
A ball of paper you want to open. A few words show on the outside, and the sheet opens out under
the cursor until all of it can be read, then crumples up again. For terms, a guarantee, a note from
the founder: whatever people expect not to like. It took the place of `iron-card`, which never
shipped.
**Not this:** a picture of a ball that fades into a picture of a page.
*Technique:* the words are printed on a mesh that is really folded, plane after plane, into a ball.
The HTML stays underneath, to be read out and pressed.

### 48. `subscription-calendar`
Where the money goes. A month with an amount on every day something is paid, and each amount turns
over to show what it is for, while the total goes to that one figure. For a budgeting app or a
bank. It took the place of `streak-dots`, `streak-badges` and `flip-calendar`, none of which
shipped.
**Not this:** a date picker, or a tooltip on every day.
*Technique:* two sides to every block, turned away from the side the cursor came in on.

### 49. `drop-stat`
A figure with weight. It falls through the floor, others fall past, and it comes down again,
bounces and comes to rest leaning on itself. For the row of numbers in the middle of a page. It
took the place of `bead-dial` and then `abacus-stat`, neither of which shipped.
**Not this:** digits that roll in a window (that is `tumbler-price`), or a number that counts up.
*Technique:* gravity, a few shrinking bounces and a lean for each digit, on one transform.

### 50. `water-button`
A button that is water, not a button with water in it. The edge goes out to meet the cursor, hangs
on as it leaves, and lets go with a shake. Two loose drops are drawn in and join it.
**Not this:** a tiled pool with floats in it (built first, and too close to its reference), a fill
that rises (that is `liquid-fill-button`), or a ripple circle on click.
*Technique:* shapes that melt together, under a grid of wave heights, drawn by a shader.

### 51. `clothesline-cards`
The people behind the work, hung out on a line. The cursor is the wind that swings them, and the
one it stops at turns round to say what it does. For the team section of a studio or a shop.
**Not this:** a fan of cards that opens (that is `fan-stack`), badges on hooks, or a carousel.
*Technique:* a pendulum for every card, and a line in straight pieces from peg to peg, all of it
transforms.

## Candidates

None left. New ideas go here first, as a table of slug, group, idea, not this and touch
(`docs/MOTION.md` G8). They are ideas, not permission, until they are approved.

---

## Cut

Effects abandoned at the 90-minute mark. Recording them here is what makes cutting feel
like progress instead of failure.

| Slug | Why cut | Replaced by |
|---|---|---|
| — | — | — |

## Retired

Out of the gallery, and still installable, because an install URL is a public API
(`docs/REGISTRY.md`). The page of a retired effect redirects to the one that replaced it.

| Slug | Why | Replaced by |
|---|---|---|
| `tilt-card` | A tilting card is everywhere, and this one had little to say on a page | `cipher-card` |
| `chase-border-card` | The turn was too quiet to notice | `electric-border-card` |
| `reveal-card` | A caption that slides in over a picture gave little reason to hover | `weigh-card` |
| `lens-card` | It showed a second picture, and said nothing about the first | `analyzer-card` |

## Explicitly not in scope

This held for v1 and holds for v2. Do not build these. Every one of them is how a previous attempt died.

- Vertical categories: marketing, ecommerce, SaaS, dashboard, blocks, sections, templates
- npm package (`npm i hoverui`) — the registry JSON *is* the distribution
- MDX docs site, sidebar navigation, versioned docs
- Playground, live code editor, theme customiser, and prop controls beyond the sliders below
- Figma file, design tokens export
- Pro tier, licensing, payments, accounts
- Framework ports (Vue, Svelte, Astro)
- Any effect requiring a runtime dependency
- Any component whose value is markup rather than hover behaviour

## Site upgrade

Approved 2026-12-24. At 40 effects the single page was slow to load and hard to find things
in, so three things that v1 ruled out, or never needed, are now in scope. Nothing else is.

1. **Lighter loading.** Each preview's script loads as its tile comes near the viewport.
2. **Search and filters** in the gallery: by name, by group, and by how an effect plays on
   touch. Client-side over `lib/registry.ts`, with no search service and no dependency.
3. **A page per effect**: its own link, with the preview, the code and the install command.
   Generated from the registry and the component's own code. Only the advice on when to use it is
   written by hand (`lib/guidance.ts`, 2026-12-28).

**Sliders on an effect's page**, approved 2026-12-24. They are optional: an effect gets them when
it is eligible and needs them. First used on `louvre-image`, and on `lens-card` before it was retired. A slider sets a number the component already takes as a prop, inside the range
its Intent allows, and the page gives back the props to copy. No prop is added to an effect to
give it a slider, and duration and curve are not offered: those are what the motion gate tunes.

## Definition of done for v1

The first item is met. Progress on the rest is tracked in `TASKS.md`.

- 12 effects live at `hoverui.com`, each installable from a clean project in one command
- Every effect matches its Intent and avoids its Not this
- Every effect passes `docs/MOTION.md`
- Single-page landing + gallery, no docs framework
- One stranger has installed it

Stars are not the metric. One stranger's install is the metric.
