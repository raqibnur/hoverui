# Build plan — 10 working days

One effect per commit. Update this file as you go; it is the source of truth for where
the project is.

> **Status, 2026-12-23 — v1 is deployed.** All twelve items at
> `https://hoverui.com/r/<slug>.json` return 200 and match `public/r/`, and the shadcn CLI
> reads the live registry (checked with `shadcn view` on `reveal-card`).
>
> A tick below means built and rendering, not gate-clean. The last full `/ship-check` was
> **BLOCKED with 60 findings**; 7 were closed, which leaves 53 on record. No effect file has
> changed since, but the list has not been re-checked either.
>
> A full install into a separate project has been done for one effect, `reveal-card`, which
> landed in `components/hover/` byte-identical to source with no added dependencies. The
> other eleven are not individually verified.
>
> What comes next is under [v2](#v2).

## Day 1 — the loop
- [x] Scaffold Next + Tailwind + shadcn init (`docs/REGISTRY.md`)
- [x] Drop in this kit: `CLAUDE.md`, `SCOPE.md`, `docs/`, `.claude/`, `lib/`, `registry/`
- [x] `registry:build` script wired into `build`
- [x] `magnetic-button` rendering locally
- [x] Install it from a separate throwaway project — verified with `reveal-card` rather
      than `magnetic-button`: file landed in `components/hover/`, byte-identical to source,
      no packages and no `globals.css` edit attributable to HoverUI (the target project's
      `shadcn init` added its own, which is not the same thing). README step 5's remaining
      two checks — real phone, keyboard and reduced-motion — are tracked at Day 8
- [x] Deploy, `hoverui.com` pointed at it
- [x] Ugly is fine. The loop being closed is the deliverable.

## Day 2-3 — the gallery
- [x] Gallery grid, grouped by buttons / cards / text
- [x] Tile = live preview, hoverable in place
- [x] Code tab reading from `lib/source.ts`
- [x] Copy-install button
- [x] Dark mode via CSS vars only — shipped with the 2026-09-29 redesign (`docs/DESIGN.md`)
- [x] No sidebar, no search, no MDX. Stop when it works.

## Day 4-7 — the remaining 11
90 minutes each. Not working? Cut it, log it in `SCOPE.md`, move on.

Built and rendering. Gate verdicts from `/ship-check` step 7 in brackets — every one is
open, and `docs/FIXES.md` governs what happens next.

- [x] `liquid-fill-button` [BLOCKED — 5]
- [x] `border-trace-button` [BLOCKED — 9, incl. the ring defect found on device]
- [x] `scramble-button` [BLOCKED — 6]
- [x] `spotlight-card` [BLOCKED — 7; 6 repaired, G15 surface question still open]
- [x] `tilt-card` [BLOCKED — 5]
- [x] `reveal-card` [BLOCKED — 3]
- [x] `chase-border-card` [BLOCKED — 2]
- [x] `stagger-text` [BLOCKED — 4]
- [x] `draw-underline` [BLOCKED — 3]
- [x] `blur-swap-link` [BLOCKED — 3]
- [x] `slide-marquee-link` [BLOCKED — 5]

## Day 8 — the gate
- [x] `/ship-check` on all 12 — ran in full; verdict **BLOCKED — 60** (28 buttons
      including 2 cross-cutting, 17 cards, 15 text), plus 3 spec conflicts tracked
      separately. 7 closed since: spotlight-card's six repairs and the `baseline-ui` gap
- [ ] Real phone over local IP: resting states, no stranded hovers — partial only, three
      effects tested by hand; the other nine have never been on a device
- [ ] Keyboard-only pass through the whole gallery
- [ ] Reduced motion pass — reviews already found two regressions here, so this pass has
      known work waiting for it
- [x] OG image, favicon, meta, title — `metadataBase`, `openGraph` and `twitter` added;
      `app/opengraph-image.tsx` generates a real 1200×630 PNG at build time (verified: valid
      PNG, absolute `og:image`, alt text emitted); `app/favicon.ico` in place; the Create
      Next App SVGs removed from `public/`
- [ ] Every effect installs clean from a fresh project — 1 of 12 done (`reveal-card`).
      Worth prioritising `border-trace-button` and `chase-border-card`: they are the only
      two carrying a `css` field, so they are the only two whose install has a step that
      can silently half-succeed — the component arrives but its keyframes do not, and the
      animation never runs. Both declare it correctly in `public/r/`; nobody has watched
      the CLI actually apply it

## Day 9 — the pitch
- [x] Hero that demonstrates itself — runs `StaggerText` and `MagneticButton` live
- [x] Landing copy (`docs/LAUNCH.md`)
- [ ] Record the 30-second video
- [ ] Write the X post, the Reddit post, the Peerlist entry
- [x] README with the install command at the top

## Day 10 — ship
- [x] Deploy final
- [ ] Post in order (`docs/LAUNCH.md`)
- [ ] Answer comments for six hours
- [ ] Set the weekly-effect reminder before closing the laptop

## Then
- [ ] `awesome-shadcn-ui` PR
- [ ] shadcn registry directory PR for `@hoverui`
- [ ] One effect per week, shipped as a clip

## v2
Candidates and approval rules are in `SCOPE.md`.

- [ ] Re-run `/ship-check` on the twelve, then fix or dismiss what is left of the 53 findings
- [x] Approve the first batch: up to four, each with an Intent and a Not this
- [x] Decide whether "lists" becomes a fourth group: yes
- [x] Build batch 1, one commit each
  - [x] `glide-highlight`
  - [x] `peek-link`
  - [x] `lens-card`
  - [x] `relay-arrow-button`
- [ ] Batch 1 on a real phone, and under reduced motion at the OS level
- [x] Batch 1 deployed
- [x] Choose batch 2: the four remaining candidates
- [x] Build batch 2, one commit each
  - [x] `row-flood`
  - [x] `sibling-recede`
  - [x] `dock-swell`
  - [x] `fan-stack`
- [ ] Batch 2 on a real phone, and under reduced motion at the OS level
- [x] Batch 2 deployed
- [ ] Touch pilot: `row-flood` (press), `dock-swell` (slide), `fan-stack` (scroll)
  - [x] Built and reviewed
  - [x] Approved
  - [x] Touch written into `docs/MOTION.md` G7 and G8
- [ ] Touch for the rest
  - [x] Press: `liquid-fill-button`, `relay-arrow-button`, `scramble-button`, `border-trace-button`, `blur-swap-link`, `slide-marquee-link`
  - [x] Slide: `lens-card`, `spotlight-card`, `glide-highlight`, `sibling-recede`, `tilt-card`
  - [x] Scroll: `stagger-text`, `draw-underline`, `reveal-card`, `chase-border-card`
  - [ ] Press, slide and scroll effects tried on a real phone
- [ ] One clip a week
- [x] Collect candidates for batch 3: twenty-four, in `SCOPE.md`
- [x] Choose batch 3, and add the Images group
- [x] Build batch 3, one commit each, with touch from the start
  - [x] `scrub-image`
  - [x] `register-print`
  - [x] `tear-ticket`
  - [x] `plucked-list`
- [ ] Batch 3 on a real phone, and under reduced motion at the OS level
- [x] Batch 3 deployed
- [x] Choose batch 4, and add the Numbers group
- [x] Build batch 4, one commit each, with touch from the start
  - [x] `door-button`
  - [x] `sundial-card`
  - [x] `cut-word`
  - [x] `tumbler-price`
- [ ] Batch 4 on a real phone, and under reduced motion at the OS level
- [x] Batch 4 deployed
- [x] Choose batch 5
- [x] Build batch 5, one commit each, with touch from the start
  - [x] `gauge-stat`, `cut-word`: tried, and the earlier previews kept
  - [x] `avatar-part`
  - [x] `file-drawer`
  - [x] `echo-text`
- [ ] Batch 5 on a real phone, and under reduced motion at the OS level
- [x] Batch 5 deployed
- [x] Choose batch 6
- [x] Build batch 6, one commit each, with touch from the start
  - [x] `peel-button`
  - [x] `hinge-card`
  - [x] `louvre-image`
  - [x] `sag-text`
- [ ] Batch 6 on a real phone, and under reduced motion at the OS level
- [x] Batch 6 deployed
- [x] Choose batch 7
- [x] Build batch 7, one commit each, with touch from the start
  - [x] `trade-places-button`
  - [x] `exploded-card`
  - [x] `crop-image`
  - [x] `bracket-link`
- [ ] Batch 7 on a real phone, and under reduced motion at the OS level
- [x] Batch 7 deployed
- [x] Choose batch 8
- [x] Build batch 8, one commit each, with touch from the start
  - [x] `halftone-button`
  - [x] `compass-card`
  - [x] `depth-image`
  - [x] `breathe-panels`
- [ ] Batch 8 on a real phone, and under reduced motion at the OS level
- [x] Batch 8 deployed

## Preview redesign

New effects wait for this. The rules are in `docs/DESIGN.md` § Previews.

- [x] First five: `liquid-fill-button`, `spotlight-card`, `peek-link`, `avatar-part`, `tumbler-price`
- [x] "Copy this example" on the effect page
- [x] Cut the first five down to one thing each, with no outer border
- [x] The other 8 buttons
- [x] `draw-underline`, `blur-swap-link`, `slide-marquee-link`
- [x] `glide-highlight`, `row-flood`, `sibling-recede`, `dock-swell`, `plucked-list`
- [x] `gauge-stat`, `cut-word`: tried, and the earlier previews kept
- [x] Polish: `tilt-card`, `reveal-card`, `chase-border-card`, `lens-card`, `tear-ticket`, `hinge-card`, `compass-card`
- [x] Cards for real sections: `chase-border-card` (pricing), `reveal-card` (project), `tilt-card` (membership), `compass-card` (feature), `fan-stack` (collection)
- [x] Polish: `stagger-text`, `echo-text`, `sag-text`, `bracket-link`
- [x] More for real sections: `file-drawer` (selected work), `row-flood` (tour dates), `register-print` (event), `exploded-card` (hosting), `sibling-recede` (site menu), `plucked-list` (questions)
- [x] Replace `chase-border-card` with `electric-border-card`, and `tilt-card` with `cipher-card`

## Site upgrade

- [x] Allow search and per-effect pages in `SCOPE.md`
- [x] Load each preview's script only as its tile comes near
- [x] Search, and filters by group and by touch
- [x] A page per effect
- [ ] Search and lazy loading on a real phone
- [x] Lighter loading, search, hero and footer deployed (2026-12-24)
- [x] Effect pages deployed (2026-12-24)
- [x] A new hero: the board, a key per effect
- [ ] The board on a real phone
- [x] New hero deployed (2026-12-25)

## Section batch: five effects for real sections

- [x] `split-address` (contact), `crumpled-paper` (terms), `subscription-calendar` (budgeting), `drop-stat` (numbers), `water-button` (main action)
- [x] Two motion reviews, clean installs, and touch in Safari on the simulator
- [x] `clothesline-cards` (team), with two motion reviews, a clean install, and touch in Safari on the simulator
- [x] New previews: `spotlight-card` (voice agent), `hinge-card` (smart home)
- [x] `spotlight-card`: the light no longer jumps when the cursor comes back before it has faded
- [ ] The six on a real phone
- [ ] Deployed

## Finishing: every component, one by one

- [x] Review all 51 with `ui-ux-pro-max`: 18 ready, 21 small fixes, 12 to redesign
- [x] The 21 small fixes: pointer on buttons, words clear of dots, text at 12px, links at 44px, stronger strings
- [x] Text: `echo-text` (speaker), `sag-text` (hammock), `bracket-link` (portfolio). `stagger-text`, `blur-swap-link` and `slide-marquee-link` stay as they were
- [x] `scrub-image`, `louvre-image`, `crop-image` and `depth-image` stay as they are
- [x] Replace `reveal-card` with `weigh-card` (a kitchen scale, and the price on its button)
- [x] Replace `lens-card` with `analyzer-card` (a target that names what is in the drink)
- [x] `sundial-card` (a week of sales, the numbers in the shadows) and `avatar-part` (says who each person is)
- [x] `exploded-card` (a metal card that comes apart into its layers)
- [x] `compass-card` (fine needles that meet at the cursor) and `fan-stack` (photographs in a paper sleeve)
- [x] The effect page: a workbench with tabs and a side panel, when to use each effect, and a settings table
