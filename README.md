<div align="center">

# HoverUI

**Hover effects for React and Tailwind. Copy, paste, no dependencies.**

[![CI](https://github.com/raqibnur/hoverui/actions/workflows/ci.yml/badge.svg)](https://github.com/raqibnur/hoverui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Effects](https://img.shields.io/badge/effects-20-black)
![Runtime deps](https://img.shields.io/badge/runtime%20deps-0-black)

[Effects](#the-effects) · [Curves](#the-curves) · [Accessibility](#accessibility) · [Roadmap](#roadmap) · [Contributing](CONTRIBUTING.md)

<img src="docs/hover-ui.png" alt="The HoverUI gallery: a hero reading “Hover effects for React and Tailwind” above the install command, with a row of four button tiles below — each showing the effect live and the motion values it runs on." width="100%">

</div>

```bash
npx shadcn@latest add https://hoverui.com/r/magnetic-button.json
```

One file lands in `components/hover/`. Nothing is installed, nothing is added to your
`globals.css`, and there is no package to keep up to date. The code is yours from that
moment on.

## What it's for

Landing pages, portfolios, marketing sites — surfaces a visitor arrives at once and
should remember. Deliberately **not** app chrome: in a dashboard the right amount of
hover animation is usually none, and the 420ms release curves in here would be wrong.

Not a component library either. No Button, no Card, no Dialog — shadcn/ui already won
that. HoverUI ships one thing: the hover effect.

## The effects

Swap the slug to install any of them.

#### Buttons

| Slug | What it does |
|---|---|
| [`magnetic-button`](registry/hover/magnetic-button) | Faintly attracted to the cursor. The overshoot on release is where the personality lives. |
| [`liquid-fill-button`](registry/hover/liquid-fill-button) | Colour floods in from the exact edge the cursor crossed. |
| [`border-trace-button`](registry/hover/border-trace-button) | A light runs one lap of the border, draws it closed and settles into a low glow. |
| [`scramble-button`](registry/hover/scramble-button) | The label decodes left to right, so the eye can follow a wavefront across the word. |
| [`relay-arrow-button`](registry/hover/relay-arrow-button) | The arrow leaves through one corner; a beat later its twin arrives from the opposite one. |
| [`door-button`](registry/hover/door-button) | The label slides apart like two doors, with a second label standing behind. |
| [`peel-button`](registry/hover/peel-button) | The corner nearest the cursor peels back like a sticker. |
| [`trade-places-button`](registry/hover/trade-places-button) | The icon and the label swap sides, the icon passing in front. |
| [`halftone-button`](registry/hover/halftone-button) | A print screen of dots swells until it is solid ink. |
| [`water-button`](registry/hover/water-button) | The button is a drop of water. Its edge reaches for your cursor, hangs on, and lets go. |

#### Cards

| Slug | What it does |
|---|---|
| [`spotlight-card`](registry/hover/spotlight-card) | A soft light under the surface trails the cursor, lifting the border as it passes. |
| [`cipher-card`](registry/hover/cipher-card) | The cursor is a scanner: past it the card breaks into code, and it puts itself together again on leave. |
| [`weigh-card`](registry/hover/weigh-card) | Things drop onto a kitchen scale, the display runs up to their weight, and the button turns into the price. |
| [`electric-border-card`](registry/hover/electric-border-card) | Current strikes where the cursor crosses the edge, crackles while it stays, and drains out where it leaves. |
| [`analyzer-card`](registry/hover/analyzer-card) | A target follows the cursor and names what it is over, with live figures for how sure it is. |
| [`fan-stack`](registry/hover/fan-stack) | A stack of prints opens like a hand of cards, dealt away from the side you came in on. |
| [`tear-ticket`](registry/hover/tear-ticket) | The stub tears along its perforation from the end nearer the cursor, and hangs by the other. |
| [`sundial-card`](registry/hover/sundial-card) | The cursor is the sun: only the shadows move, each from its own foot. |
| [`hinge-card`](registry/hover/hinge-card) | The cover swings open a little from the side you came in by. |
| [`exploded-card`](registry/hover/exploded-card) | A flat card tips back and comes apart into the thin layers it is made of. |
| [`compass-card`](registry/hover/compass-card) | Fine needles gather around the cursor, long close by and dots far away. |
| [`full-quote-card`](registry/hover/full-quote-card) | A short quote opens into everything they said, and each of its words goes back to where it came from. |
| [`iron-card`](registry/hover/iron-card) | A headline printed on creased cloth. Your cursor is the iron, and presses it flat. |
| [`clothesline-cards`](registry/hover/clothesline-cards) | Cards hang on a line and your cursor is the wind. The one you point at turns round. |

#### Images

| Slug | What it does |
|---|---|
| [`scrub-image`](registry/hover/scrub-image) | Crossing the image flips through its frames, then riffles back when you leave. |
| [`register-print`](registry/hover/register-print) | Three ink plates slide into register, and the picture snaps true. |
| [`louvre-image`](registry/hover/louvre-image) | Slats turn over one after another to show a second picture. |
| [`crop-image`](registry/hover/crop-image) | The frame closes in on one detail while the picture holds still. |
| [`depth-image`](registry/hover/depth-image) | The subject holds still while the scene moves around it. |

#### Text and links

| Slug | What it does |
|---|---|
| [`stagger-text`](registry/hover/stagger-text) | Letters lift in a 35ms wavefront, legible at every frame. |
| [`draw-underline`](registry/hover/draw-underline) | Draws from the side you entered, retracts toward the side you left. |
| [`blur-swap-link`](registry/hover/blur-swap-link) | A camera rack focus between two labels, not a crossfade. |
| [`slide-marquee-link`](registry/hover/slide-marquee-link) | The label rolls over letter by letter as its copy arrives from below. |
| [`peek-link`](registry/hover/peek-link) | An image rides beside the cursor, leaning with its speed. |
| [`cut-word`](registry/hover/cut-word) | The word is sliced across the middle and opens to show a line inside. |
| [`echo-text`](registry/hover/echo-text) | Outlines of the word trail out on the far side from the cursor. |
| [`sag-text`](registry/hover/sag-text) | The word sags like a string where the cursor leans on it. |
| [`bracket-link`](registry/hover/bracket-link) | Brackets open from the middle of the word and clasp its ends. |
| [`split-address`](registry/hover/split-address) | An address comes apart at its joints, and each piece says what it stands for. |

#### Lists

| Slug | What it does |
|---|---|
| [`glide-highlight`](registry/hover/glide-highlight) | One highlight travels between items, stretching as it moves. |
| [`row-flood`](registry/hover/row-flood) | Colour fills a row from the edge you crossed and drains out of the edge you leave by. |
| [`sibling-recede`](registry/hover/sibling-recede) | The item you point at stays put; the rest step back by distance. |
| [`dock-swell`](registry/hover/dock-swell) | A swell follows the cursor along a row that never changes width. |
| [`plucked-list`](registry/hover/plucked-list) | The lines between rows are strings: cross one and it bends, slips off and rings. |
| [`avatar-part`](registry/hover/avatar-part) | Overlapping faces step aside so the one you point at shows whole. |
| [`file-drawer`](registry/hover/file-drawer) | The file you point at comes up, and those in front tip forward. |
| [`breathe-panels`](registry/hover/breathe-panels) | One panel opens as the others narrow, and no picture is squashed. |

#### Numbers

| Slug | What it does |
|---|---|
| [`tumbler-price`](registry/hover/tumbler-price) | Each digit rolls the shortest way round to the new price, units first. |
| [`gauge-stat`](registry/hover/gauge-stat) | A needle swings from its peg, runs past the value and settles on it. |
| [`subscription-calendar`](registry/hover/subscription-calendar) | A month with an amount on every day you pay. Point at one and it turns over to show what for. |
| [`drop-stat`](registry/hover/drop-stat) | The figure falls through the floor, then drops in from the top, bounces and settles. |

Every entry in [`SCOPE.md`](SCOPE.md) carries an **Intent** and a **Not this** — what the
effect is, and the median version of it that was deliberately avoided.

## The curves

Published on purpose. Built-in CSS easings are too weak and read as unintentional, so
every effect draws from three:

| Token | Curve | Used for |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entering, responding to the cursor |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Moving or morphing on screen |
| `--ease-spring` | `cubic-bezier(0.34, 1.40, 0.64, 1)` | Releasing, with slight overshoot |

Response is fast and the settle is slow — 100-140ms to track the cursor, 350-450ms to
return to rest. Symmetric timing is what makes an effect read as a CSS default.

## Accessibility

Not a footnote. It is most of [`docs/MOTION.md`](docs/MOTION.md), and it is the reason to
pick this over the fiftieth "awesome hover effects" collection.

- **Touch** — pointer work is gated on `(hover: hover) and (pointer: fine)`, so tapping
  never strands an effect mid-state, and every effect has a decided resting state that
  looks finished on its own.
- **Keyboard** — no cursor means you get the effect's *arrival* state: the fill completes,
  the underline draws, the card lifts without tilt.
- **Reduced motion** — gentler, not absent. Transforms go, colour and opacity stay.

If you find one that misses this, that is a bug and it is the highest-priority kind.

## Roadmap

| | Milestone |
|---|---|
| ✅ | Registry, gallery, and all twelve effects built |
| ✅ | Motion + accessibility gate (G1-G16) defined and applied |
| ✅ | Open source: license, contribution path, CI, registry drift check |
| ✅ | OG image, favicon, meta |
| ✅ | Verified installable from a separate project with the shadcn CLI |
| ✅ | Registry live at `hoverui.com` |
| ⬜ | Close the open gate findings — see [`TASKS.md`](TASKS.md) |
| ✅ | v2 batch 1: four effects and the Lists group |
| ✅ | v2 batch 2: four more, three of them lists |
| ✅ | v2 batch 3: four more, and the Images group |
| ✅ | v2 batch 4: four more, and the Numbers group |
| ✅ | v2 batch 5: four more |
| ✅ | v2 batch 6: four more |
| ✅ | v2 batch 7: four more |
| ✅ | v2 batch 8: four more |
| ⬜ | Choose the next batch from the candidates in [`SCOPE.md`](SCOPE.md#candidates) |
| ⬜ | The 30-second demo video, then launch ([`docs/LAUNCH.md`](docs/LAUNCH.md)) |

**v2 is growing in batches of up to four.** A new effect is merged only once it
is approved in [`SCOPE.md`](SCOPE.md#v2) — file an
[effect proposal](https://github.com/raqibnur/hoverui/issues/new?template=effect_request.yml)
to suggest one.

The plan is **one new effect per week, posted as a clip.** Never an npm package, MDX docs
site, playground, Figma file, Pro tier, or framework port — every one of those is how a
previous attempt at this project died. Full list in [`SCOPE.md`](SCOPE.md).

## Using it in your project

**Requirements:** React 19, Tailwind CSS 4, and a project set up for the shadcn CLI. No
runtime dependency beyond React itself — no motion library, no GSAP, not even `clsx`.

MIT. Use the effects in anything, including commercial and closed-source work. No
attribution required and nothing to keep in your bundle — once the file is in your repo
it is ordinary source code you own.

## Contributing

Start with [`CONTRIBUTING.md`](CONTRIBUTING.md), which has the full authoring pipeline.
Fixes to the existing effects are very welcome.

```bash
git clone https://github.com/raqibnur/hoverui.git
cd hoverui
npm ci
npm run dev
```

| File | What it covers |
|---|---|
| [`SCOPE.md`](SCOPE.md) | Every effect with its Intent and Not this, plus the v2 candidates. Read before building anything. |
| [`docs/AUTHORING.md`](docs/AUTHORING.md) | How to write an effect, with the reference implementation. |
| [`docs/MOTION.md`](docs/MOTION.md) | G1-G16, the motion and accessibility gate. Non-negotiable. |
| [`docs/FIXES.md`](docs/FIXES.md) | The canonical repair for every gate. |
| [`docs/REGISTRY.md`](docs/REGISTRY.md) | registry.json, build, serve, deploy, namespace. |
| [`docs/LAUNCH.md`](docs/LAUNCH.md) | What ships on launch day, and what deliberately doesn't. |
| [`CLAUDE.md`](CLAUDE.md) | The five hard rules and the working agreements. |

## License

[MIT](LICENSE) © Raqib Nur
