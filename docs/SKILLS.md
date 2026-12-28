# Installed skills

HoverUI pins a small, fixed set of external skills. They are chosen once, vendored into
the repo, and not re-selected per effect.

## Precedence — read this before installing anything

**`SCOPE.md`, `docs/MOTION.md`, and `docs/DESIGN.md` outrank every installed skill.**

Where a skill conflicts with them, the repo wins, and the conflict is reported to the
human — never silently resolved. **No skill may authorise adding a dependency.**

This is not hypothetical. `baseline-ui` requires accessible component primitives from
Base UI, React Aria, or Radix for anything with keyboard or focus behaviour. Every
HoverUI effect has focus behaviour, and HoverUI ships zero runtime dependencies. An agent
that treats the skill as authoritative will install Radix and believe it followed
instructions. When that rule fires, the correct response is:

```
CONFLICT: baseline-ui primitives rule vs CLAUDE.md rule 2 (zero dependencies).
Repo wins. Effect ships unstyled-primitive-free with hand-rolled focus handling
per MOTION.md gate 9. No action taken.
```

### Known `baseline-ui` conflicts — settled, do not re-litigate

Recorded here before install, per "Adding a skill later" below. Every row is a rule the
skill states as MUST or NEVER that this repo overrides. A reviewer citing one of these
against an effect is reporting a conflict, not finding a defect.

| `baseline-ui` rule | Overridden by | Ruling |
| --- | --- | --- |
| MUST use Base UI / React Aria / Radix primitives for keyboard or focus behaviour | CLAUDE.md rule 2 | Repo wins — zero runtime dependencies, focus hand-rolled per G9 |
| MUST use `motion/react` for JS animation | CLAUDE.md rule 2 | Repo wins — no dependency; effects are CSS-driven with custom properties |
| MUST use `cn` (`clsx` + `tailwind-merge`) | CLAUDE.md rule 2 | Repo wins — array + `.filter(Boolean).join(" ")` throughout |
| NEVER add animation unless explicitly requested | `SCOPE.md` | Repo wins — animation is the product |
| NEVER exceed 200ms for interaction feedback | `MOTION.md` G3 | Repo wins — bands are 180-260ms enter, 350-450ms release |
| NEVER introduce custom easing curves | `MOTION.md` G2 | Repo wins — three named project curves are mandatory |
| MUST animate only `transform` / `opacity` | `MOTION.md` G12 | Repo wins — G12 also permits `filter` and `clip-path` |
| SHOULD avoid animating `background` / `color` | `MOTION.md` G12 | Repo wins for local UI; several effects animate `border-color` by design |
| NEVER use gradients unless explicitly requested | `SCOPE.md` §5, §10 | Repo wins — radial and conic gradients are the named technique |
| NEVER use glow effects as primary affordances | `SCOPE.md` §3, §5 | Repo wins — the glow *is* the effect in two entries |

What `baseline-ui` is retained for, and where it is authoritative: spacing, hierarchy,
typography, `text-balance` / `text-pretty` / `tabular-nums`, `size-*`, `h-dvh`, fixed
z-index scale, `aria-label` on icon-only buttons, and one accent per view. That is the
review it was pinned to do.

### Known `improve-animations` conflicts — settled, do not re-litigate

Emil Kowalski's review skill, checked against this repo before it was installed. It is written for
product interfaces, and says so: its own table lets marketing pages run longer. HoverUI is for
those pages, which is where most of these come from.

| `improve-animations` rule | Overridden by | Ruling |
| --- | --- | --- |
| Hover effects are seen tens of times a day, so remove or reduce them | `CLAUDE.md`, Audience | Repo wins — these are for pages a visitor sees once or twice |
| Prefer deleting the animation; report what could animate and doesn't | `SCOPE.md` | Repo wins — the animation is the product, and new ones are decided in `SCOPE.md` |
| Never animate what the keyboard starts | `MOTION.md` G9 | Repo wins — focus shows the effect's arrival state |
| UI animations stay under 300ms | `MOTION.md` G3 | Repo wins — its bands, and the exceptions named there |
| Exits run faster than entrances | `MOTION.md` G4 | Repo wins — respond fast, settle slow |
| Its `--ease-in-out` and `--ease-drawer` curves; plain `ease` for hovers | `MOTION.md` G2 | Repo wins — the project curves only |
| Curves and durations live in shared tokens | `CLAUDE.md` rule 1 | Repo wins — one self-contained file per effect, so values repeat |
| Springs through Motion, `useReducedMotion()`, Base UI variables | `CLAUDE.md` rule 2 | Repo wins — zero runtime dependencies |
| Never drive a child's transform from a variable on its parent | `MOTION.md` G14 | Repo wins — but report it where one variable restyles many children on every move |
| Only `transform` and `opacity`; no `requestAnimationFrame` loops | `MOTION.md` G12 | Repo wins — `filter`, `clip-path` and the canvases named there are allowed |
| Block or Approve, with tiers of commentary | `motion-reviewer` | Repo wins — one table, a gate on every row, then `PASS` or `BLOCKED` |

What it is retained for, and where it adds to the gates: motion that jumps when it is interrupted
halfway, closed parts that stay mounted and can still be clicked or tabbed into, a reduced-motion
rule that loses on specificity, the wrong transform origin, and a fix that has to work as written.

### Known `no-slop-design` conflicts — settled, do not re-litigate

Only two of its files are here, `references/moodboard.md` and `references/anti-slop.md`, unchanged. Its
`SKILL.md` is left out on purpose. It is a process for whole websites, and would start on any request
to make something look better: four questions first, competitor research, photographs, a token
pipeline and a `design/` folder, for a preview that is one file.

| `no-slop-design` rule | Overridden by | Ruling |
| --- | --- | --- |
| At least five references, a third of them not interfaces, two from the local market | `DESIGN.md`, Working from a reference | Repo wins — the ones the user sends, and one unrelated source to mix in |
| Every visual value is a token | `DESIGN.md`, Previews | Repo wins — a preview uses literal values, so that it can be copied out whole |
| No glows, spotlights, gradients on buttons, or violet to pink | `SCOPE.md`, `DESIGN.md` | Repo wins where it is the effect, the material, or what the user asked for |
| No drawn characters or illustration made by an agent; use licensed photographs | `DESIGN.md`, Previews | Repo wins — everything is drawn in the file, and nothing is loaded |
| No bounce, no hover lift, nothing over 400ms | `MOTION.md` G2, G3 | Repo wins — its curves and bands |
| Geist is a startup default | `DESIGN.md`, Typography | Repo wins — the face is already chosen |

What it is retained for: naming what is taken from a reference and what is not, mixing two sources,
and one question asked of every part, which is whether it was chosen or just happened.

## Pinned

| Skill | Where it runs | Why |
|---|---|---|
| `baseline-ui` | `motion-reviewer`, `/ship-check` — **review only** | Catches spacing, hierarchy, and typography slop in the gallery and landing page. It is a remediation skill, so it belongs on the review side, never in the build step |
| `improve-animations` | `motion-reviewer` — **review only**, its `REVIEW.md` and `RULES.md` | A second pass over motion, after the gates. Its other five ways (`audit`, `find`, `remove`, `interrupt`, `performance`) are not used here: three of them edit files, and `find` proposes new motion |
| `no-slop-design` | Designing a preview **from a reference** — two of its files, by path | Keeps ours from coming out as a copy of the reference, or as one more generic card. The method itself is in `DESIGN.md` |

## Read once, not installed

| Skill | When |
|---|---|
| `gpt-tasteskill` | Read before finalising `docs/DESIGN.md`, then discard. It pushes toward distinctiveness; the rest of the collection pushes toward correctness, and those are different jobs |

## Deliberately not installed

| Skill | Why not |
|---|---|
| `emil-design-eng` | The building half of the skills `improve-animations` comes from. `docs/MOTION.md` is already derived from it — the three easing curves, transitions over keyframes, respond-fast-settle-slow, reduced-motion-means-gentler. Installing it gives two copies of one opinion in different words, and the agent gets to choose which phrasing to obey |
| `fixing-motion-performance` | Same ground as `MOTION.md`. A second motion authority is how gates get negotiated instead of met |
| `improve-ui` | Audits an existing product surface and writes plans. There is no surface to audit until the gallery ships; revisit for v2 |
| Everything else | Not pinned. Browsing the registry mid-build is scope creep wearing a lab coat |

## Install

Vendor them into the repo — do not fetch at runtime, because the upstream output changes
as that repo changes and an unpinned review is not reproducible.

There is no `add` subcommand. `ui-skills` offers `start`, `categories`, `list` and `get`,
and **`get` writes the skill to stderr, not stdout** — redirecting stdout alone silently
produces an empty file, which is how `baseline-ui` came to be listed as pinned while no
skill file existed. Capture stderr, and check the result in:

```bash
npx ui-skills get baseline-ui 2>&1 >/dev/null > .agents/skills/baseline-ui/SKILL.md
ln -sfn ../../.agents/skills/baseline-ui .claude/skills/baseline-ui
```

`improve-animations` comes from [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT)
through a different tool. Name the one skill, or it offers all of them. The same command updates it:

```bash
npx skills@latest add emilkowalski/skills --skill improve-animations --agent claude-code --yes
```

It lands in `.claude/skills/improve-animations`, and `skills-lock.json` records the commit: `3ee2f06`,
of 2026-12-26. After an update, read the diff and check it against the table above.
`motion-reviewer` reads it by path, because a copy of the same
name in someone's own `~/.claude/skills` would otherwise be used in its place, whatever its age.

`no-slop-design` is two files and the licence, copied by hand from
[its repository](https://github.com/agshinrajabov/no-slop-design) at commit `ae2ecc2`, 2026-09-25. Do not
run its installer here: that brings the whole process with it.

`skills-lock.json` does not cover `baseline-ui` or `no-slop-design`, and its `computedHash` changes with the version of
the tool that wrote it, so every skill is pinned by the vendored files themselves being in git — diff them to see
upstream drift.

Never fetch the whole registry at once. Twelve effects routed through an open registry produce
twelve locally-reasonable, collectively-incoherent designs, and a library's entire value
is looking like one thing. The registry's own routing skill agrees: prefer one skill, two
at most, three only for broad review.

## Adding a skill later

Requires all three:

1. A named problem the pinned set demonstrably missed
2. A check of its rules against `MOTION.md` and rule 2, with conflicts written into the
   precedence section above *before* installing
3. All 12 effects live in production

Not before.
