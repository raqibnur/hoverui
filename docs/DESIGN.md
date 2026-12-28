# Homepage design spec

Authoritative. If a build decision conflicts with this file, this file wins.

## Thesis

**The page is achromatic at rest. Colour is a function of the cursor.**

No accent colour appears anywhere until the pointer moves. Then a charge follows it, and
effects bloom only underneath it. The site demonstrates itself before the visitor
consciously interacts with anything.

This is deliberate positioning. Every component-library site in this category is
dark-mode-first with a neon or gradient accent; matching them means looking like a clone
on day one. It is also correct on the merits: for a motion library, a loud palette
competes with the product. Boldness is spent on motion. Everything else stays quiet.

Amended 2026-12-25: this governs the page, not what stands on its stages. A preview is an
object with its own colours, as a photograph would be. See § Previews.

## Tokens

Declared on `:root` in `app/globals.css`, then mapped to `--color-*` in the `@theme inline`
block above them (Tailwind v4). Adding a token means editing both places.

```css
--paper:   #E7E9E4;  /* page — pale grey-green, a lab bench, not cream */
--surface: #F4F5F2;  /* tile surface */
--ink:     #14150F;  /* text — near-black, green-shifted, never #000 */
--mid:     #646860;  /* labels, mono metadata, secondary text */
--rule:    #CDD1C8;  /* hairlines */
--brand:   #FF5400;  /* the brand, at full strength — ONLY under the pointer */
--charge:  #B83A00;  /* the same hue, dark enough to carry text — ONLY under the pointer */
```

## The brand, in two tones

The brand colour is `#FF5400`. It is a light colour, and this is a light page, so it cannot
do every job an accent normally does — hence two tones rather than one. Measured against the
palette:

| | on `--paper` | on `--surface` | `--paper` on it | `--ink` on it |
|---|---|---|---|---|
| `--brand` #FF5400 | 2.63 | 2.94 | 2.63 | **5.70** |
| `--charge` #B83A00 | **4.71** | **5.27** | **4.71** | 3.33 |

So:

- **`--brand` is for being seen as colour, never for carrying meaning.** The charge field's
  radial (decorative, 9% alpha, no contrast requirement) and fills that put `--ink` on top of
  it. It must never be a text colour, a focus ring, or a fill under light text.
- **`--charge` is for everything that has to be read**: hover and focus text, focus rings,
  the tile readouts, and fills carrying `--paper`. It is the brand hue taken down to a
  luminance that clears AA in both directions.

`--charge` was an electric indigo before the brand was settled; everything that was indigo is
now the dark brand tone, so the page has one hue rather than two. Both tones remain forbidden
at rest — the thesis is unchanged, it is just the brand's colour now instead of a borrowed
one. Re-measure before altering either value.

`--mid` is the quiet token, not the invisible one, and it has to clear **AA at 4.5:1** on
both `--paper` and `--surface`. It carries the eyebrows, the slugs, the motion readouts and
the footer — most of the page's copy, nearly all of it at 10-12px. It shipped at `#7C8177`,
which measures **3.26:1** on `--paper` and fails; `#646860` measures 4.65:1 on `--paper` and
5.20:1 on `--surface`. The bar is not negotiable and it is the project's own: `stagger-text`
rejects a staggered opacity ripple specifically because the composite lands at 3.85:1, "under
AA for normal text". A palette that fails the test an effect was made to pass is the same bug
one level up. Re-measure before darkening or lightening this token.

`--rule` is exempt — hairlines and tile borders are decorative, and no control on this page
depends on one to be findable.

The tile surface is `--surface`, **not** `--card`. `--card` is shadcn's own token: it is
pure white at `:root` and near-black under `.dark`, while `--ink` and `--rule` do not
invert. Reaching for `bg-[var(--card)]` therefore gives you white on `--paper` today and
near-black text on a near-black fill the moment anything sets `.dark`. Only the six tokens
above are HoverUI's; everything else in `app/globals.css` belongs to shadcn.

`--charge` is forbidden in any resting state. No charge-coloured buttons, headings,
links, borders, or badges at rest. If it is visible without the pointer nearby, it is a
bug.

## Dark theme

Amended 2026-09-29 with the homepage redesign: the page ships a light and a dark theme,
switched from the round control beside the GitHub pill (`components/site/theme-toggle.tsx`).
The first visit follows the OS; a choice is stored under `hoverui-theme` and applied by an
inline script in `app/layout.tsx` before first paint, so there is no light flash.

The dark theme does not invert the concept — it is the same bench with the lights down, and
the thesis holds unchanged: achromatic at rest, colour only under the pointer. The six tokens
are redefined under `.dark` in `app/globals.css`, re-measured:

| token | dark value | on dark `--paper` | on dark `--surface` |
|---|---|---|---|
| `--ink` | `#ECEDE8` | 16.34 | 15.17 |
| `--mid` | `#8D9187` | **5.98** | **5.55** |
| `--charge` | `#FF7A3D` | **7.42** | **6.89** |
| `--rule` | `#2A2C25` | decorative | decorative |

`--brand` keeps `#FF5400`. The charge field's alpha is a token (`--charge-alpha`): 9% on the
light bench, 7% on the dark one, where the same radial would otherwise read as a torch.

Three more tokens serve the header pills and solid badges: `--chrome` (dark in both themes:
`#14150F` light, `#1B1C17` dark), `--chrome-fg` and `--chrome-mid` (7.49 / 7.00:1). Because
the pill is dark everywhere, `--brand` is the hover colour on it (5.70 / 5.32:1). `--on-brand`
(`#14150F`, fixed) is the text colour for any `--brand` fill, since `--ink` now inverts.

A `.light` class re-applies the light tokens to a subtree, and `.dark` the dark ones. The
effect page's stage uses this so an effect can be judged on either background regardless
of the page theme. Text that sits straight on the stage must therefore use the tokens, never
literal hex — a hardcoded `#14150F` label disappears on the dark stage. An object that brings
its own ground uses literal colours throughout, and looks the same on both.

## Previews

Added 2026-12-25, when the motion had got ahead of the look. The previews still to be brought up
to it are listed in `TASKS.md`.

These are where a preview starts, not a limit on it. When a design needs one more element or detail
to be itself, it gets it.

- **Start from where it goes.** Before drawing anything, name the section of a landing page it
  belongs to and the job it does there: the plan to choose, a project in a portfolio, a product in
  a shop. Then design the finished thing, with real words and one clear action. Someone looking at
  it should know at once where they would put it. This matters most for cards, which are what
  people reach for most and find hardest.
- **A button preview is the button.** Nothing around it: no card, no heading, no picture. It
  carries its own colour and is large, 64px tall with 18px text.
- **A text preview is the words.** Large, 34px or more, and short. Where the movement is already
  about the letters, as in `stagger-text`, `blur-swap-link` and `slide-marquee-link`, the word stands
  alone: things drawn round it only take the eye off it. Where the movement is that of a thing, as
  in `sag-text` and `echo-text`, the word may be part of that thing, and is still the largest part.
  Straight on the stage, it takes the page's text colour, or one colour that has 3:1 on both stages.
- **Everything else is one thing and the effect.** One number, one line or one picture, on a
  ground of its own, and what its section needs around it: a plan has a price, what you get and a
  button. Nothing beyond that. No badges, progress bars, second buttons, eyebrows or footers: each
  of them takes a look away from the effect. Print that belongs to the object, such as the gate on a
  boarding pass, may stay, and may be small.
- **It lives inside the stage.** The tile is already a card, so nothing in it casts a drop shadow
  of its own, or has a tray, ring or hairline round it. A picture that floats, as in `peek-link`,
  may cast a small one. It fits the stage at the height the stage already has.
- **It has material.** Buttons are lit from above with inset light: a bright top edge and a darker
  lower one.
- **Its outline is the object's.** Everything that is not a button is a thing with an edge of its
  own: a ticket's bitten corners, a bank card's proportions, a print's square edge, a shop's arch. Cover the words, and it
  should still be plain which card is which. A rounded rectangle is what is left when nobody has
  decided what the thing is.
- **One strong colour each.** No two neighbours share one. Each has to stand out on both the light
  and the dark stage.
- **Nothing borrowed.** Everything is drawn in the file. No logos, no real people. Photographs only
  where the thing is a photograph, as in `fan-stack`: made for us, in `public/previews/<slug>/`,
  under 60 KB each, with a width, a height and `loading="lazy"`.
- **The effect still wins.** Nothing else in the preview moves by itself, and the effect is the
  largest change on the stage when it plays.

### Working from a reference

A reference is an idea to build from, not a thing to copy. Before drawing, write down three things
and say them to whoever sent it:

- **Taken.** One or two things, named exactly: "one big number and almost no other words", not
  "the clean look".
- **Not taken.** What stays behind. Always its object, its drawing, its words and its brand.
- **Ours.** The object we draw instead, and the section of a landing page it is for.

Then:

- **Find out which part they want.** The idea, the structure or the colours. Where they name one,
  follow that part closely and make the rest ours. Their words come before this list.
- **Mix two sources.** One reference alone gives a knock-off. Take the layout from one place and the
  object or the colours from another that has nothing to do with it.
- **Put the two side by side before showing it.** If someone could take ours for the reference, or
  for one of our other previews, it is not done.
- **Ask of each part: was it chosen, or did it just happen?** Go through §1 and §3 to §5 of
  `.agents/skills/no-slop-design/references/anti-slop.md` with that question. A hit is a question, not
  a fault: a glow that is the idea stays. What it may not decide is in `docs/SKILLS.md`.

The method is from [no-slop-design](https://github.com/agshinrajabov/no-slop-design), by Agshin
Rajabov, MIT.

## Typography

| Role | Face | Usage |
|---|---|---|
| Display | Bricolage Grotesque (variable) | H1 and section headings. `letter-spacing: -0.04em`, weight 500, set very large. Use the width axis; it is why this face was chosen |
| Body / UI | Geist, falling back to Inter Tight | Everything conversational |
| Utility | Geist Mono | Eyebrows, motion values, install command, counts |

Load through `next/font/google`. If Geist is unavailable, Inter Tight is the substitute —
do not substitute the display face.

Sentence case in body copy. The eyebrows are the exception: mono, uppercase, tracked out,
because they are labels on an instrument, not sentences.

## Layout

The diagram below is the v1 layout. Since the 2026-09-29 redesign the header is three
floating pills (logo · section nav with `/r/` · GitHub + theme toggle), and tiles are
bezels with a footer strip — see § Tile metadata. Since 2026-12-25 the hero is two columns:
the headline, one sentence and one button on the gallery's left edge, and the board on the
right (stacked below `lg`, text first). It has room above and below; on a laptop the search bar
shows at the fold, and the first tiles start just under it.

```
┌────────────────────────────────────────────────────────┐
│ hoverui                              github    /r/     │  hairline rule below
├────────────────────────────────────────────────────────┤
│                                                        │
│   HOVER EFFECTS            ╱╲                          │  "HOVER" runs stagger-text
│   FOR REACT AND          ╱ ▱▱ ╲   the board:           │
│   TAILWIND.            ╱ ▱▱▱▱▱▱ ╲  a key per effect    │  the keys hover
│                        ╲ ▱▱▱▱▱▱ ╱                      │
│   Every key is a …       ╲ ▱▱ ╱                        │
│   ( Browse all 44 → )      ╲╱                          │
│                                                        │
├────────────────────────────────────────────────────────┤
│ BUTTONS ──────────────────────────────────── 03 / 04  │  mono eyebrow, hairline, built/planned
│  ┌──────────────┐                                      │  a tile is a "channel":
│  │ title   ⧉ ⟨⟩ │  ← identity + persistent copy cmd/code
│  │ ┌──────────┐ │                                      │
│  │ │  [live]  │ │  ← recessed stage, effect uncovered  │
│  │ └──────────┘ │                                      │
│  │ track·release│  ← readout, always on; lights --charge on hover
│  │ curve        │     values mono, --ink→--charge      │
│  └──────────────┘                                      │
├────────────────────────────────────────────────────────┤
│ CARDS ────────────────────────────────────── 00 / 04  │  unbuilt slots show offline "channels"
│ TEXT & LINKS ───────────────────────────────── 00 / 04  │
└────────────────────────────────────────────────────────┘
```

No sidebar. Search was ruled out until the gallery reached 40 effects; see § Finding an effect.

## The hero

Every element in the hero either is shipped inventory or is the stack the product targets:

- The word "HOVER" in the H1 runs `stagger-text`, and the button is `relay-arrow-button`
- The word "Tailwind" in the H1 is the Tailwind lockup: the mark is sampled into particles
  the cursor pushes aside, the wordmark beside it stays type
  (`components/hero/tailwind-logotype.tsx`)
- **The board** (`components/hero/board.tsx`), an isometric keyboard with one key per effect.
  It replaced the performing pitch on 2026-12-25

The board is the registry drawn as an object, not an illustration beside it. It is built from
`lib/registry.ts` in the gallery's order, so a new effect adds a key by itself, and every key is
a link to that effect's page. Give a new effect a drawing in `components/hero/key-glyphs.ts`;
without one its key shows initials.

- **The keys hover.** The one under the pointer comes up off the board and its neighbours follow
  by distance. The screen along the back names it
- **The thesis holds.** A lit key means a cursor is on it. Before the visitor's arrives there is
  a drawn one: it laps the board once, in under five seconds, and waits on a key. It gives way to
  the real pointer at once and comes back when that leaves. It is also how a phone learns that
  the keys move
- The links are a still sheet over the drawing, at rest height. If the rising caps were the
  links, a key could lift out from under the pointer and flicker
- On touch a sideways slide runs along the keys, a tap opens one, and a vertical swipe scrolls
- The board is one tab stop, and the arrow keys move between keys. The gallery lists the same
  links in full
- Under reduced motion nothing rises and there is no lap. The lit key changes colour
- The board is page furniture, not a HoverUI effect: it never enters `registry.json`

There is no install command here (removed 2026-12-24). A command for one arbitrary effect asks
for a decision before the visitor has seen any; every effect's page carries its own.

No screenshot, no gradient orb, and no object that is not made of the registry.

**The logotype is the one amendment to that rule, and it is a narrow one.** It is not
decoration dropped into the headline: it occupies the exact position of a word that was
already there, carries the same information that word carried, and is hoverable — so it
obeys the same "the hero demonstrates itself" logic as the other two. It is deliberately
*not* a HoverUI effect. It is vendored from the Originkit registry, lives in
`components/hero/`, never enters `registry.json`, and leaves the list in `SCOPE.md`
untouched. It imports nothing but React, so rule 2 in `CLAUDE.md` still holds.

Only the mark is sampled. A particle field resolves no finer than its lattice, and at this
size the wordmark's stems are barely wider than one — sampling them spent most of the
particles reconstructing an outline the eye reads better as a solid, so it looked like a
broken font rather than an effect. The mark is two broad strokes and carries it.

It obeys the page thesis rather than being exempted from it: the mark rests in `--ink` and
samples Tailwind's own #38BDF8 only while the pointer is on the lockup. Colour is still a
function of the cursor. It sits inline in the H1, sized in `em` so it tracks the type, and
rests assembled — the vendored "roam" idle, which scatters the dots until hovered, read as
noise mid-sentence at headline size. The vendored physics has no reduced-motion or touch
handling of its own, so repulsion and pointer events are enabled only behind a
`(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)` gate;
everything else gets the mark assembled, static and in `--ink`.

If a later edit makes this the thin end of a wedge — an illustration, a screenshot, a
gradient — the rule above is the one that wins, not this paragraph.

## The footer

Added 2026-12-24. The last thing on the page is something to play with, so that reaching the end
is worth it. It is a place of its own, not one more tile: `components/site/site-footer.tsx` is a
lawn, edge to edge, with the word HOVER standing in it.

- It stands on the page's own ground in both themes, with no line or change of colour where the
  gallery ends. It was tried as an always-dark block, and against the pale page that was too much
- **The grass is exempt from the page's thesis, on purpose:** it is green at rest. It was tried
  grey, and as a gallery tile; both made the ending look like more gallery. Nothing above it may
  borrow the exemption
- The letters (`components/site/footer-letters.tsx`): H is a `hinge-card`, O the retired
  `lens-card`, which links to `analyzer-card`, V a
  `scrub-image` that fills like a glass, E a `louvre-image`, R a `peel-button`. Each is the
  shipped component, and a link back up to its own tile. They are drawn, not set: one block
  alphabet with a shared height and stem, so five different effects still read as one word
- A letter's sheet is the colour of the ground and has no edge, so at rest there is only the
  word. `--brand` appears once an effect is played
- HOVER is always one row, down to 320px. On a phone the peel and the lens are sized down
- The lawn (`components/site/grass.tsx`) parts around the pointer, and is a brighter green where
  the pointer has just been. One gust crosses it when it is first seen, which is also how a phone learns
  that it moves. Under reduced motion there is no gust and no bending, only the colour
- The lawn is page furniture, not a HoverUI effect: it never enters `registry.json`. It imports
  nothing but React, and its loop stops when the last blade is upright

## Signature: the charge

A single throttled `pointermove` listener on `document` writes `--px` and `--py` to
the field and to the tiles, the only things that read them. Neither is inherited: written to
`<html>`, they restyled the whole page on every move. A fixed, very low-alpha radial of `--charge` sits behind the
grid and tracks those vars.

- One listener for the whole page. Never one per tile.
- No React state. `style.setProperty` only.
- The radial is large and faint — a field, not a spotlight. If it reads as a cursor
  torch, reduce the alpha until it is almost subliminal.

## Tile metadata

Each tile is a bezel holding a recessed stage where the effect performs uncovered, with a
footer strip beneath: the name, a persistent one-line readout of the motion values in mono
(`track 120ms · release 420ms`), the install-command copy, and an arrow. The strip
links to the **effect page**. Groups lay out two columns wide so every stage has room. Where a
group has an odd number of effects the last tile spans both columns, so no group ends on an
empty cell.

The tile carries the page thesis in three places, all achromatic at rest:

- **The lit edge.** The bezel is painted with the same `--px`/`--py` radial as the charge
  field, on `fixed` attachment so it lines up with the field behind the page. The field
  passes through the tile at its usual alpha instead of stopping at the edge, and the
  hairline nearest the cursor warms to `--charge` — on neighbouring tiles too, so the grid
  reads as one surface in one field. No extra listener; `.gallery-tile` in
  `app/globals.css`. Fine pointers only (iOS ignores `fixed`).
- **Focus marks.** Four viewfinder corners inside the stage, `--mid` at rest. On hover or
  focus-within they close in on the effect (scale, out-curve, 220ms) and take `--charge`;
  they release on the spring. Reduced motion keeps the colour and drops the travel.
- **The bench.** A faint dot lattice on the stage, strongest at the walls and masked out
  at the centre, so nothing ever sits behind the effect itself.

The footer leads with the effect's channel number, counted down the page (mono, hidden
below `sm` so the readout keeps its room).

The curve lives on the effect's page rather than on the tile.

The readout is **always legible, not hover-gated**. The motion quality gate is the
project's differentiator, so it is shown, not hidden — nobody else publishes their easing
curves because most of them have not thought about them. At rest the values sit in quiet
mono; under the pointer they *energise* to `--charge` (the hairline warms with them). That
is the page thesis applied to a tile — colour is a function of the cursor — rather than
chrome that slides in and out. Pull the values from `lib/registry.ts`; never hand-type
them into the page.

The install copy lives in the tile footer and is **persistent** — discoverable without
hovering, reachable by keyboard, identical on touch. The code on
an effect's page reads the registry item itself, `/r/<slug>.json`, so a copied component is byte-for-byte what
installs.

Each section heading carries its count in brackets (`Buttons [04]`), resting in `--mid` and
warming to `--charge` while the pointer is in the section, plus `built / planned` on the
right (e.g. `03 / 04 shipped`). Showing both
communicates a complete, curated, finite set in progress — the positioning.
Unbuilt slots render as offline channels (dashed, a flat "signal" line, no copy controls),
so the set is visible without ever faking a working effect.

## The effect page

Added 2026-12-24. Every effect has a page at `/effects/<slug>`, prerendered from
`lib/registry.ts` and the built registry item. It replaced a modal sheet with the same content,
which had no address to share or to be found by. In order:

- **The workbench** (`components/effect/workbench.tsx`), redesigned 2026-12-28: one large panel with
  the effect on a stage and everything about it beside it. On a phone the name comes first, then the
  stage, then the rest
  - **Preview and Code tabs.** The stage has a reset, and a light/dark switch of its own so an effect
    can be judged on either background. It follows the page until someone flips it. Behind Code are the
    file as it installs, the example, and the keyframes when it has any
  - **The panel**: the name, the one-line description, the facts, and the install command for the
    visitor's package manager. Copying that command is the page's one filled button
  - **Copy this example**, where the preview stands on its own: its source with the import pointed
    at the installed file. It is read from the file the gallery renders (`lib/item.ts`), and left out
    for a preview that uses this site's tokens or display face, which would arrive plain
  - Where they are needed, **sliders** for the numbers the component already takes (`SCOPE.md` § Site
    upgrade), slow motion at a quarter of the speed, and the changed props to copy. Dragging a
    slider plays the effect, since the cursor is busy (`components/effect/demo-pointer.ts`). The
    sliders are `controls` in `lib/registry.ts`, and the build fails if one does not start at the
    component's default. Effects built on CSS `:hover` need another way to be played first
- **When to use it, and when not to** (`lib/guidance.ts`). The only part written by hand, and the
  build fails for an effect without it. Name real sections and real subjects, and be honest in the
  second list: that is what makes the first one worth believing
- **Use it**: the import line, and what to know first (the registry item's own description)
- **Settings**: every prop with its type, default and meaning, read from the component's own code
  (`lib/props.ts`). A prop therefore needs a comment above it, in words a visitor understands, and
  the build fails without one
- **Motion**: every published value plus the curve, read from `lib/registry.ts`
- The same footer as the home page. The previous and next effects are at the top, beside the
  breadcrumb

It is a reference page, not a docs site: no sidebar and no code editor (`SCOPE.md`).
Links between pages are full page loads, so that Back returns to the gallery with its scroll
position and filters. A shared link shows a card drawn by `opengraph-image.tsx` beside the page.

## Finding an effect

Added 2026-12-24, at 40 effects. One bar sits between the hero and the first group: a search
field, a chip per group, and a chip per touch type (press, slide, scroll). It is one line on a
laptop, and it shows at the fold there, under the hero.

- Chips are toggles. Pressing the active one clears it, so there is no "All".
- An active chip is `--ink` on `--paper` reversed. `--charge` stays under the pointer.
- Groups with no match disappear. The count and the Clear button show only while filtering.
- Following a section link while filtered clears the filters first, so the link always lands.
- Filtering is instant. It is a tool, not a demonstration, so nothing animates.

## Loading

Every preview is in the static HTML, at rest and at its real size. Its script loads when the
tile comes within a screen of the viewport, so the page never shows a blank stage and never
shifts. `components/gallery/previews.tsx` explains how.

## Touch

No cursor, so the charge follows the tile nearest the viewport centre during scroll,
reusing the same two CSS vars. Every effect rests in its finished state — a tile whose
content only exists on hover is broken on a phone. See rule 5 in `MOTION.md`.

## Copy

> **Hover effects for React and Tailwind.**
> Every key is a working effect. Point at one to lift it, open it to try it, and add it to your
> project as a single file.
> Browse all 44. (The number is read from `lib/registry.ts`.)

Say what it does. No "elevate your UI", no "beautiful, modern components", no adjectives
that could describe any library.

## Acceptance

- [ ] `--charge` is invisible with the pointer parked off-screen
- [ ] Hero H1 triggers `stagger-text`; every key on the board lifts and links to its effect's page
- [ ] Exactly one page-wide pointer listener. The lawn's are on the footer alone
- [ ] Each letter of HOVER plays on hover, focus and touch, and links to its tile
- [ ] The lawn draws no frames once the pointer has left it
- [ ] No React state updates on pointer movement
- [ ] Tile motion values are read from `lib/registry.ts`, not hardcoded in JSX
- [ ] Keyboard tab through the whole page shows a visible focus state at every stop
- [ ] A tile's whole strip, arrow included, opens its effect page; Back keeps scroll and filters
- [ ] `prefers-reduced-motion` disables the charge tracking and all travel
- [ ] Real phone: no stranded hover states, all tiles legible at rest
- [ ] Lighthouse performance ≥ 95
