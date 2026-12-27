export type EffectGroup = "button" | "card" | "image" | "text" | "list" | "number";

/**
 * The motion signature shown in mono on each gallery tile. These are the real values from
 * the effect's `.tsx`, restated here so the tile can render them without importing the
 * component's internals. The gate (docs/MOTION.md) is the product's differentiator, so the
 * curves are surfaced on the page on purpose — nobody else publishes theirs.
 */
export type EffectMotion = {
  /** Cursor-tracking duration, if the effect tracks the pointer. Omit for enter-only effects. */
  track?: string;
  /**
   * Delay between one element and the next, for effects whose identity is a wavefront
   * rather than a duration — stagger-text's 35ms is the effect, not a detail of it. It is
   * its own field because it is not a duration: every other value here answers "how long
   * does this take", and this one answers "how far apart are they".
   */
  stagger?: string;
  /**
   * How far one channel runs ahead of another, for effects whose identity is that ordering
   * — blur-swap-link's optics lead its opacity, and SCOPE §11 says that lead is the entire
   * difference between a rack focus and a crossfade. Same reasoning as `stagger`: a number
   * that IS the effect gets a field rather than a sentence in prose.
   */
  lead?: string;
  /**
   * Time to the effect's fully arrived state, for effects with no separate leave/settle
   * transition to publish under `release` — e.g. scramble-button, where leaving mid-decode
   * no longer cancels or eases anything (MOTION.md G4/G5), so there is nothing to name as
   * a "release". An effect publishes `arrival` or `release`, not both.
   */
  arrival?: string;
  /** Release / settle duration — the motion a leave/blur actually triggers. Omit if the
   * effect has none (see `arrival`). */
  release?: string;
  /** The settle curve. */
  curve: string;
};

/**
 * How an effect plays without a cursor (docs/MOTION.md G8): under a press, following a finger,
 * or once as it scrolls into view. `rest` is the documented exception, an effect that only
 * shows its resting state on touch. The gallery filters on this.
 */
export type EffectTouch = "press" | "slide" | "scroll" | "rest";

/**
 * A number the effect already takes as a prop, offered as a slider on its page. The range stays
 * inside what SCOPE.md allows the effect to be, so no setting on the site breaks its Intent.
 * `value` is the component's own default; the effect's page fails to build if they differ.
 */
export type EffectControl = {
  prop: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
};

export type Effect = {
  slug: string;
  title: string;
  group: EffectGroup;
  touch: EffectTouch;
  /** One line, written for someone scanning the gallery. No marketing adjectives. */
  description: string;
  controls?: EffectControl[];
  motion: EffectMotion;
};

/**
 * Metadata only — no component imports, so this stays importable from server components.
 * Preview components are mapped separately in components/gallery/previews.tsx.
 * Order here is the order in the gallery.
 */
export const effects: Effect[] = [
  {
    slug: "liquid-fill-button",
    title: "Liquid Fill Button",
    group: "button",
    touch: "press",
    description:
      "Colour floods in from the edge the cursor crossed. The fill origin tracks the real entry point.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "magnetic-button",
    title: "Magnetic Button",
    group: "button",
    touch: "rest",
    description: "Pulls toward the cursor, springs back on leave.",
    motion: {
      track: "120ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "border-trace-button",
    title: "Border Trace Button",
    group: "button",
    touch: "press",
    description:
      "A light runs one lap of the border from where you came in, and draws a line that closes and holds.",
    motion: {
      // The lap is 920ms. What is published is the leave, the release a visitor sees.
      release: "400ms",
      curve: "ease",
    },
  },
  {
    slug: "scramble-button",
    title: "Scramble Button",
    group: "button",
    touch: "press",
    description:
      "The label decodes left to right over 700ms, like a wavefront sweeping the word into place.",
    motion: {
      // Unlike the other three buttons, this effect has no leave/settle transition to
      // publish under `release`: leaving or blurring mid-decode no longer cancels
      // anything (MOTION.md G4/G5) — the in-flight wavefront just keeps running to
      // `children`, so there is nothing a leave actually triggers. `arrival` names what
      // does happen: the time for the decode to reach the last character. "linear"
      // describes it literally — each character's lock time is spaced in equal, linear
      // proportion to its position (i+1)/length of the total duration, not eased in/out.
      arrival: "700ms",
      curve: "linear",
    },
  },
  {
    slug: "relay-arrow-button",
    title: "Relay Arrow Button",
    group: "button",
    touch: "press",
    description:
      "The arrow leaves through one corner and, a beat later, its twin arrives from the opposite one.",
    motion: {
      // The lead is the beat between one arrow going and the other coming, which SCOPE §16
      // names as the effect. The release is the original landing back on the spring.
      lead: "70ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "spotlight-card",
    title: "Spotlight Card",
    group: "card",
    touch: "slide",
    description:
      "A soft light trails the cursor beneath the surface, lifting the border as it passes.",
    motion: {
      // Both are transform transitions the effect actually performs: --hui-duration
      // carries 140ms while tracking and 420ms on leave, and the leave is the one that
      // uses the spring — the light settles back with a touch of overshoot (G4).
      track: "140ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "cipher-card",
    title: "Cipher Card",
    group: "card",
    touch: "slide",
    description:
      "The cursor is a scanner: past it the card breaks into code, and it puts itself together again on leave.",
    motion: {
      track: "260ms",
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "reveal-card",
    title: "Reveal Card",
    group: "card",
    touch: "scroll",
    description:
      "The media recedes and desaturates while the caption rises into the space it vacates.",
    motion: {
      // Enter is 220ms with the out-curve and leave is 420ms with the spring, both carried
      // on --hui-duration/--hui-ease. The published pair is the leave, which is the one
      // that resolves on screen; the curve named here is the one the release actually runs.
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "electric-border-card",
    title: "Electric Border Card",
    group: "card",
    touch: "scroll",
    description:
      "Current strikes where the cursor crosses the edge, crackles around the card while it stays, and drains out where it leaves.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "lens-card",
    title: "Lens Card",
    group: "card",
    touch: "slide",
    description:
      "A soft lens shows a second image through the first, follows the cursor, and drifts home on leave.",
    controls: [
      { prop: "radius", label: "Lens size", min: 50, max: 150, step: 2, value: 92, unit: "px" },
    ],
    motion: {
      // Tracking sits at the top of its band because the lag is what makes it read as glass.
      // The release is the lens closing and going home on the spring.
      track: "140ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "fan-stack",
    title: "Fan Stack",
    group: "card",
    touch: "scroll",
    description:
      "A stack of prints opens like a hand of cards, dealt away from the side the cursor came in on.",
    motion: {
      // The deal is on the way open only. Closing squares every print up at once.
      stagger: "30ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "stagger-text",
    title: "Stagger Text",
    group: "text",
    touch: "scroll",
    description:
      "Letters lift in a 35ms wavefront, so the word reads as a row of keys going down in sequence.",
    motion: {
      // Each character rises in 200ms and falls in 420ms with the spring; the published
      // release is the fall, which is the one a leave triggers and the one carrying the
      // overshoot. The 35ms is the gap between one character and the next — SCOPE §9 names
      // it as the effect itself, so it is surfaced rather than left to prose.
      stagger: "35ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "draw-underline",
    title: "Draw Underline",
    group: "text",
    touch: "scroll",
    description:
      "The rule draws from the edge the cursor crossed and retracts toward the edge it left.",
    motion: {
      // 220ms to draw, 380ms to retract, both on the out-curve. The published curve is not
      // the spring the release band usually pairs with, and deliberately: overshoot past
      // zero on scaleX is a negative scale, so the rule would flip and grow back mirrored.
      // The asymmetry G4 asks for is carried by the two durations instead.
      release: "380ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "blur-swap-link",
    title: "Blur Swap Link",
    group: "text",
    touch: "press",
    description:
      "Focus is pulled across the label, and each letter gives way to the one in its place.",
    motion: {
      // For one letter, which starts 24ms after the one before it.
      lead: "127ms",
      release: "380ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "slide-marquee-link",
    title: "Slide Marquee Link",
    group: "text",
    touch: "press",
    description:
      "The label rolls over letter by letter, each sliding out as its copy arrives from below.",
    motion: {
      // For one letter, which starts 26ms after the one before it.
      release: "420ms",
      curve: "cubic-bezier(0.32, 0.72, 0, 1)",
    },
  },
  {
    slug: "peek-link",
    title: "Peek Link",
    group: "text",
    touch: "rest",
    description:
      "An image rides just off the cursor, leaning against its speed and swinging upright when the hand stops.",
    motion: {
      // Position trails on 140ms. The release is the swing back upright, which runs whenever
      // the hand stops and not only on leave.
      track: "140ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "glide-highlight",
    title: "Glide Highlight",
    group: "list",
    touch: "slide",
    description:
      "One highlight travels between the items of a nav or list, stretching as it moves and gathering itself on arrival.",
    motion: {
      // Two edges on two clocks: 220ms on the edge facing the destination and 380ms on the
      // one behind it. That 160ms gap is the stretch, so it is published as the lead. The
      // release is the trailing edge going home, on the spring for hops up to 160px and on
      // the out-curve past that, where 5% of overshoot would be too much.
      lead: "160ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "row-flood",
    title: "Row Flood",
    group: "list",
    touch: "press",
    description:
      "Colour fills a row from the edge the cursor crossed and drains out of the edge it leaves by.",
    motion: {
      // Not the spring: an overshoot past empty would have nothing to show.
      release: "380ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "sibling-recede",
    title: "Sibling Recede",
    group: "list",
    touch: "slide",
    description:
      "The item you point at stays put while the rest step back, further the further away they are.",
    motion: {
      // Per step of distance, and only when the set was at rest.
      stagger: "30ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "dock-swell",
    title: "Dock Swell",
    group: "list",
    touch: "slide",
    description:
      "A swell follows the cursor along a row that keeps its width: what the near items gain, the far ones give up.",
    motion: {
      track: "120ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "scrub-image",
    title: "Scrub Image",
    group: "image",
    touch: "slide",
    description:
      "Crossing the image flips through its frames like a flipbook, then riffles back when you leave.",
    motion: {
      track: "120ms",
      release: "420ms",
      curve: "linear",
    },
  },
  {
    slug: "register-print",
    title: "Register Print",
    group: "image",
    touch: "scroll",
    description:
      "Three ink plates sit slightly out of line, then slide into register and the picture snaps true.",
    motion: {
      stagger: "40ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "tear-ticket",
    title: "Tear Ticket",
    group: "card",
    touch: "press",
    description:
      "The stub tears along its perforation from the end nearer the cursor, and hangs by the other.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "plucked-list",
    title: "Plucked List",
    group: "list",
    touch: "scroll",
    description:
      "The lines between rows are strings: cross one and it bends, slips off the cursor and rings.",
    motion: {
      release: "450ms",
      curve: "damped swing",
    },
  },
  {
    slug: "door-button",
    title: "Door Button",
    group: "button",
    touch: "press",
    description:
      "The label slides apart like two doors, with a second label standing behind it.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "sundial-card",
    title: "Sundial Card",
    group: "card",
    touch: "slide",
    description:
      "The cursor is the sun. Nothing moves but the shadows, each falling away from its own foot.",
    motion: {
      track: "120ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "cut-word",
    title: "Cut Word",
    group: "text",
    touch: "press",
    description:
      "The word is sliced across the middle and opens just enough to show a line inside.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "tumbler-price",
    title: "Tumbler Price",
    group: "number",
    touch: "press",
    description:
      "Each digit rolls the shortest way round to the new price, units first.",
    motion: {
      stagger: "30ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "gauge-stat",
    title: "Gauge Stat",
    group: "number",
    touch: "scroll",
    description:
      "The needle leaves its peg, runs past the value and comes back to it.",
    motion: {
      // The way out is the spring. Going back has none, because the peg stops the needle.
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "avatar-part",
    title: "Avatar Part",
    group: "list",
    touch: "slide",
    description:
      "Overlapping faces step aside so the one you point at shows whole, and it never moves.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "file-drawer",
    title: "File Drawer",
    group: "list",
    touch: "press",
    description:
      "The file you point at comes up, and the ones in front tip forward to let you see it.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "echo-text",
    title: "Echo Text",
    group: "text",
    touch: "slide",
    description:
      "Outlines of the word trail out behind it, always on the far side from the cursor.",
    motion: {
      track: "110-140ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "peel-button",
    title: "Peel Button",
    group: "button",
    touch: "press",
    description:
      "The corner nearest the cursor peels back like a sticker, over a colour.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "hinge-card",
    title: "Hinge Card",
    group: "card",
    touch: "press",
    description:
      "The cover swings open a little from the side you came in by, and shows a strip of the inside.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "louvre-image",
    title: "Louvre Image",
    group: "image",
    touch: "scroll",
    description:
      "The picture is cut into slats that turn over one after another, with a second picture on the back.",
    controls: [
      { prop: "slats", label: "Slats", min: 3, max: 14, step: 1, value: 7 },
    ],
    motion: {
      stagger: "30ms",
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "sag-text",
    title: "Sag Text",
    group: "text",
    touch: "slide",
    description:
      "The word hangs like a string. It sags where the cursor leans on it and springs back.",
    motion: {
      track: "120ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "trade-places-button",
    title: "Trade Places Button",
    group: "button",
    touch: "press",
    description:
      "The icon and the label swap sides, the icon passing in front.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "exploded-card",
    title: "Exploded Card",
    group: "card",
    touch: "scroll",
    description:
      "The parts lift apart along one axis, like an assembly drawing, and click back together.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "crop-image",
    title: "Crop Image",
    group: "image",
    touch: "scroll",
    description:
      "The frame closes in on one detail while the picture holds still.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "bracket-link",
    title: "Bracket Link",
    group: "text",
    touch: "press",
    description:
      "Brackets open from the middle of the word, colour it as they pass, and clasp its ends.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "halftone-button",
    title: "Halftone Button",
    group: "button",
    touch: "press",
    description:
      "A print screen of dots swells from the side you came in on until it is solid ink.",
    motion: {
      release: "400ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
    controls: [
      { prop: "columns", label: "Dots across", min: 8, max: 28, step: 1, value: 16 },
    ],
  },
  {
    slug: "compass-card",
    title: "Compass Card",
    group: "card",
    touch: "slide",
    description:
      "A field of needles turns to the cursor, the near ones first, and wobbles back to its bearing.",
    motion: {
      release: "600ms",
      curve: "damped swing",
    },
  },
  {
    slug: "depth-image",
    title: "Depth Image",
    group: "image",
    touch: "slide",
    description:
      "The subject holds still while the scene behind it and in front of it moves around it.",
    motion: {
      track: "140ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
    controls: [
      { prop: "shift", label: "Travel", min: 6, max: 32, step: 1, value: 18, unit: "px" },
    ],
  },
  {
    slug: "breathe-panels",
    title: "Breathe Panels",
    group: "list",
    touch: "press",
    description:
      "One panel opens as the others narrow, and no picture is squashed.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "full-quote-card",
    title: "Full Quote Card",
    group: "card",
    touch: "scroll",
    description:
      "A short quote opens into everything they said, and each of its words goes back to where it came from.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "split-address",
    title: "Split Address",
    group: "text",
    touch: "slide",
    description:
      "An address comes apart at its joints, and each piece says what it stands for.",
    motion: {
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "iron-card",
    title: "Iron Card",
    group: "card",
    touch: "slide",
    description:
      "A headline printed on creased cloth. Your cursor is the iron, and presses it flat.",
    motion: {
      track: "200ms",
      release: "420ms",
      curve: "cubic-bezier(0.23, 1, 0.32, 1)",
    },
  },
  {
    slug: "subscription-calendar",
    title: "Subscription Calendar",
    group: "number",
    touch: "slide",
    description:
      "A month with an amount on every day you pay. Point at one and it turns over to show what for.",
    motion: {
      track: "260ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
  {
    slug: "drop-stat",
    title: "Drop Stat",
    group: "number",
    touch: "scroll",
    description:
      "The figure falls through the floor, then drops in from the top, bounces and settles.",
    motion: {
      arrival: "2200ms",
      curve: "simulated gravity",
    },
  },
  {
    slug: "water-button",
    title: "Water Button",
    group: "button",
    touch: "press",
    description:
      "The button is a drop of water. Its edge reaches for your cursor, hangs on, and lets go.",
    motion: {
      release: "2400ms",
      curve: "simulated water",
    },
  },
  {
    slug: "clothesline-cards",
    title: "Clothesline Cards",
    group: "card",
    touch: "slide",
    description:
      "Cards hang on a line and your cursor is the wind. The one you point at turns round.",
    motion: {
      track: "260ms",
      release: "420ms",
      curve: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    },
  },
];

/**
 * How much stage a group's effects need to perform on. Not decoration: a button and a link
 * are small objects that read fine four across, but a card is a *surface* — at four across
 * the tile stage offers 180px of usable width against the 264px the card previews are
 * authored at, so every card was rendering clipped with its caption truncated. The grid
 * class for each value lives in app/page.tsx, because Tailwind cannot generate a class name
 * assembled at runtime.
 */
export type GroupDensity = "compact" | "wide";

export const groups: { id: EffectGroup; label: string; density: GroupDensity }[] = [
  { id: "button", label: "Buttons", density: "compact" },
  { id: "card", label: "Cards", density: "wide" },
  { id: "image", label: "Images", density: "wide" },
  { id: "text", label: "Text & links", density: "compact" },
  { id: "list", label: "Lists", density: "compact" },
  { id: "number", label: "Numbers", density: "compact" },
];

/**
 * Effects approved in SCOPE.md but not yet built. These are metadata only — they
 * never enter registry.json and never render a live preview. The gallery uses them to
 * show the finite, curated set as quiet placeholders so an empty section reads as
 * "curated and in progress", not "broken". Order matches SCOPE.md.
 */
export type UpcomingEffect = { slug: string; title: string; group: EffectGroup };

export const upcoming: UpcomingEffect[] = [
];

export const getEffect = (slug: string) => effects.find((e) => e.slug === slug);

export const effectsInGroup = (group: EffectGroup) =>
  effects.filter((e) => e.group === group);

export const upcomingInGroup = (group: EffectGroup) =>
  upcoming.filter((e) => e.group === group);

/** Built vs. planned for a group's eyebrow, e.g. `{ built: 2, planned: 4 }`. */
export const groupProgress = (group: EffectGroup) => ({
  built: effectsInGroup(group).length,
  planned: effectsInGroup(group).length + upcomingInGroup(group).length,
});

/** The mono metadata strip a tile reveals on hover, e.g. "track 120ms · release 420ms". */
export const motionSummary = ({ track, stagger, lead, arrival, release }: EffectMotion) =>
  [
    track && `track ${track}`,
    stagger && `stagger ${stagger}`,
    lead && `lead ${lead}`,
    arrival && `arrival ${arrival}`,
    release && `release ${release}`,
  ]
    .filter(Boolean)
    .join(" · ");

export const SITE_URL = "https://hoverui.com";

export const installCommand = (slug: string) =>
  `npx shadcn@latest add ${registryUrl(slug)}`;

export const registryUrl = (slug: string) => `${SITE_URL}/r/${slug}.json`;

/** The package managers the effect page offers, in the order shadcn's own docs list them. */
export const packageManagers = ["pnpm", "npm", "yarn", "bun"] as const;
export type PackageManager = (typeof packageManagers)[number];

/** The same shadcn add, spelled for each package manager. `npm` matches `installCommand`. */
export const installCommandFor = (pm: PackageManager, slug: string) => {
  const runner = {
    pnpm: "pnpm dlx shadcn@latest",
    npm: "npx shadcn@latest",
    yarn: "yarn shadcn@latest",
    bun: "bunx --bun shadcn@latest",
  }[pm];
  return `${runner} add ${registryUrl(slug)}`;
};

/** Where every item lands in the consumer's project — registry.json targets them all here. */
export const installTarget = (slug: string) => `components/hover/${slug}.tsx`;
