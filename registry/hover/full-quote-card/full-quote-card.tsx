"use client";

import * as React from "react";

type FullQuoteCardProps = Omit<React.ComponentPropsWithoutRef<"figure">, "children"> & {
  /**
   * Everything they said, with the words for the short version between asterisks:
   * `"I put it off for a year. *We close the books in*, what, *two days*?"`.
   * Read on their own, in order, those words have to say the same thing as the whole. A lone
   * asterisk is left as it is, and a quote with none is shown whole and stays that way. Marks go
   * round whole words, so the language has to put spaces between them.
   */
  quote: string;
  /** Classes for the block the quote stands in: background, padding, text colour. */
  quoteClassName?: string;
  /**
   * Classes for the short version. Its size is what the words shrink from. The longest kept word
   * has to fit on one line at that size.
   */
  shortClassName?: string;
  /** Classes for the whole quote. Keep the font and the tracking the same as the short one's. */
  fullClassName?: string;
  /** Who said it. Put a link in here, so that keyboard users can open the quote too. */
  children?: React.ReactNode;
};

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/** On touch: how long the short version is left to be read before it opens. */
const SEEN_WAIT_MS = 1100;

/** The kept words set off one after another, this far apart, and the last by this much at most. */
const TURN_MS = 16;
const LAST_TURN_MS = 160;
/** The rest is filled in this much later for each word away, up to this many. */
const FILL_MS = 18;
const FILL_WORDS = 12;

/** Asterisks round one or more whole words. One on its own, as in "5* service", is not a mark. */
const MARKED = /(^|[^\p{L}\p{N}*])\*(?=[^\s*])([^*]*[^\s*])\*/gu;
/** Stands in for a mark while the words are split. A private character, so no quote has it. */
const EDGE = "\uE000";

type Piece = { text: string; kept: boolean; order: number };

/** The quote as words, each in one or two pieces, because "in*," is a kept word and a comma. */
function parse(quote: string) {
  let order = 0;
  let kept = false;
  const words = quote
    .trim()
    .replace(MARKED, `$1${EDGE}$2${EDGE}`)
    .split(/\s+/)
    .map((word) => {
      const pieces: Piece[] = [];
      word.split(EDGE).forEach((text, index) => {
        if (index > 0) kept = !kept;
        if (text) pieces.push({ text, kept, order: kept ? order++ : 0 });
      });
      return pieces;
    });
  const at = words.flatMap((pieces, index) => (pieces.some((piece) => piece.kept) ? [index] : []));
  return words.map((pieces, index) => ({
    pieces,
    /** How many words away the nearest kept one is. The rest is filled in outwards from those. */
    away: Math.min(FILL_WORDS, ...at.map((kept) => Math.abs(kept - index))),
  }));
}

/**
 * Technique (G4, G5, G12).
 *
 * Both versions are always laid out, one over the other, so the card never changes size. Each
 * word of the short one knows where it stands in the whole, and travels there on `transform`
 * alone. Its place in the whole is left empty for it. The words around it then fade in, nearest
 * first, so the sentence grows out of the words that were kept.
 *
 * The distances are measured when it opens, from elements that never move, so it can be turned
 * round half way without a jump.
 *
 * G8: with no cursor it opens once, a moment after it comes into view, and stays open, because
 * the whole quote is a finished card too. G10: under reduced motion one version fades into the
 * other and nothing travels. Screen readers are only ever given the whole quote.
 */
export function FullQuoteCard({
  quote,
  quoteClassName = "rounded-md bg-neutral-900 p-6 text-white",
  shortClassName = "text-4xl leading-tight",
  fullClassName = "text-lg leading-snug",
  className,
  children,
  ...props
}: FullQuoteCardProps) {
  const inner = React.useRef<HTMLQuoteElement>(null);
  const words = React.useMemo(() => parse(quote), [quote]);

  React.useEffect(() => {
    const block = inner.current;
    const host = block?.parentElement;
    if (!block || !host) return;
    let hovering = false;
    let focused = false;
    let seen = false;
    let step: number | undefined;
    const fine = window.matchMedia(FINE_POINTER);

    const measure = () => {
      const places = block.querySelectorAll<HTMLElement>("[data-hui-place]");
      const starts = block.querySelectorAll<HTMLElement>("[data-hui-start]");
      const moves = Array.from(starts, (start, index) => {
        const from = start.getBoundingClientRect();
        const to = places[index]?.getBoundingClientRect();
        if (!to || !from.width) return null;
        const scale = to.width / from.width;
        // Lined up on their middles, which puts them on the same baseline.
        const y = to.top + to.height / 2 - (from.top + (from.height * scale) / 2);
        return { x: to.left - from.left, y, scale };
      });
      starts.forEach((start, index) => {
        const move = moves[index];
        const word = start.firstElementChild;
        if (!move || !(word instanceof HTMLElement)) return;
        word.style.setProperty("--hui-x", `${move.x.toFixed(2)}px`);
        word.style.setProperty("--hui-y", `${move.y.toFixed(2)}px`);
        word.style.setProperty("--hui-scale", move.scale.toFixed(4));
      });
    };
    /** Holds every word to where it is going, for when that place has just changed. */
    const hurry = (on: boolean) => {
      block
        .querySelectorAll<HTMLElement>("[data-hui-place], [data-hui-start] > *")
        .forEach((word) => word.style.setProperty("transition", on ? "none" : null));
    };
    const sync = () => {
      const next = hovering || focused || seen;
      if (next === host.hasAttribute("data-hui-on")) return;
      hurry(false);
      if (next) {
        measure();
        // Played by scrolling to it, it takes its time (G3). See the classes on the figure.
        host.setAttribute("data-hui-on", seen ? "seen" : "");
      } else host.removeAttribute("data-hui-on");
    };
    const enter = (event: PointerEvent) => {
      // G7: a finger does not hover. It gets the scroll below.
      if (event.pointerType === "touch" || !fine.matches) return;
      hovering = true;
      sync();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = false;
      sync();
    };
    const focus = (event: FocusEvent) => {
      // G9: a mouse click focuses too, and must not hold it open.
      focused = event.target instanceof Element && event.target.matches(":focus-visible");
      sync();
    };
    const blur = (event: FocusEvent) => {
      // From one link in the card to another, it stays as it is.
      if (event.relatedTarget instanceof Node && host.contains(event.relatedTarget)) return;
      focused = false;
      sync();
    };
    const down = () => {
      // A press takes over from the keyboard, and the browser may send no focus event for it.
      focused = false;
      sync();
    };

    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    host.addEventListener("pointerdown", down);
    // The lines break elsewhere at another width, so the words have somewhere else to be.
    let size = "";
    const sized = new ResizeObserver(() => {
      const was = size;
      size = `${block.clientWidth} ${block.clientHeight}`;
      // It always reports once at the start, when nothing has changed yet.
      if (!was || was === size || !host.hasAttribute("data-hui-on")) return;
      hurry(true);
      measure();
    });
    sized.observe(block);
    const arrival = new IntersectionObserver(
      (entries) => {
        // A fast scroll can deliver several at once. Only the newest is true now.
        const entry = entries[entries.length - 1];
        // Most of it, or for one taller than the screen, most of the screen.
        const there =
          entry.intersectionRatio >= 0.8 ||
          entry.intersectionRect.height >= window.innerHeight * 0.6;
        if (!there) {
          // Only once it has been stopped at. Scrolled past, it keeps its turn.
          window.clearTimeout(step);
          step = undefined;
          return;
        }
        step ??= window.setTimeout(() => {
          seen = true;
          arrival.disconnect();
          sync();
        }, SEEN_WAIT_MS);
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] },
    );
    // Asked again whenever the answer changes: a tablet can be given a mouse, and lose it.
    const watch = () => {
      window.clearTimeout(step);
      step = undefined;
      arrival.disconnect();
      if (fine.matches) seen = false;
      else {
        hovering = false;
        if (!seen) arrival.observe(block);
      }
      sync();
    };
    fine.addEventListener("change", watch);
    // The cursor or the focus can be here already: before this ran, or while the quote changed.
    hovering = fine.matches && host.matches(":hover");
    focused = host.querySelector(":focus-visible") !== null;
    watch();

    return () => {
      window.clearTimeout(step);
      hurry(false);
      fine.removeEventListener("change", watch);
      sized.disconnect();
      arrival.disconnect();
      host.removeAttribute("data-hui-on");
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
      host.removeEventListener("pointerdown", down);
    };
  }, [words]);

  const kept = words.flatMap(({ pieces }) => pieces.filter((piece) => piece.kept));
  const turn = Math.min(TURN_MS, LAST_TURN_MS / Math.max(1, kept.length - 1));
  /** When a word sets off, and when it has arrived: that, its travel, and a frame to spare. */
  const timing = (order: number) =>
    ({
      "--hui-turn": `${Math.round(order * turn)}ms`,
      "--hui-land": `calc(var(--hui-travel) + ${Math.round(order * turn) + 20}ms)`,
    }) as React.CSSProperties;

  return (
    <figure
      {...props}
      className={[
        "group/quote [--hui-travel:260ms] data-[hui-on=seen]:[--hui-travel:420ms]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <blockquote ref={inner} className={`relative grid ${quoteClassName}`}>
        <p className={`[grid-area:1/1] ${fullClassName}`}>
          {words.map(({ pieces, away }, index) => (
            <React.Fragment key={index}>
              {index > 0 ? " " : null}
              {pieces.map((piece, part) =>
                piece.kept ? (
                  // Its place is kept for the word that is on its way here. Once that has landed
                  // this takes over, because text in its own line is sharper than text scaled to it.
                  <span
                    key={part}
                    data-hui-place=""
                    className="whitespace-nowrap opacity-0 group-data-[hui-on]/quote:opacity-100 motion-safe:group-data-[hui-on]/quote:[transition:opacity_0s_var(--hui-land)] motion-reduce:[transition:opacity_200ms_ease]"
                    style={timing(piece.order)}
                  >
                    {piece.text}
                  </span>
                ) : (
                  <span
                    key={part}
                    className={
                      // With no short version to show, this is the only one, so it never hides.
                      kept.length === 0
                        ? undefined
                        : "opacity-0 [transition:opacity_120ms_ease] group-data-[hui-on]/quote:opacity-[0.78] motion-safe:group-data-[hui-on]/quote:[transition:opacity_240ms_ease_var(--hui-wait)] motion-reduce:[transition:opacity_200ms_ease]"
                    }
                    style={
                      {
                        "--hui-wait": `calc(var(--hui-travel) + ${away * FILL_MS - 140}ms)`,
                      } as React.CSSProperties
                    }
                  >
                    {piece.text}
                  </span>
                ),
              )}
            </React.Fragment>
          ))}
        </p>
        <p
          aria-hidden="true"
          className={[
            "pointer-events-none select-none self-center text-balance [grid-area:1/1]",
            "motion-reduce:[transition:opacity_200ms_ease] motion-reduce:group-data-[hui-on]/quote:opacity-0",
            shortClassName,
          ].join(" ")}
        >
          {kept.map((piece, index) => (
            <React.Fragment key={index}>
              {index > 0 ? " " : null}
              <span data-hui-start="" className="inline-block whitespace-nowrap">
                <span
                  className={[
                    "inline-block origin-top-left",
                    "motion-safe:[transition:transform_420ms_cubic-bezier(0.23,1,0.32,1)_var(--hui-turn)]",
                    "motion-safe:group-data-[hui-on]/quote:opacity-0 motion-safe:group-data-[hui-on]/quote:[transition:transform_var(--hui-travel)_cubic-bezier(0.23,1,0.32,1)_var(--hui-turn),opacity_0s_var(--hui-land)]",
                    "motion-safe:group-data-[hui-on]/quote:[transform:translate(var(--hui-x),var(--hui-y))_scale(var(--hui-scale))]",
                  ].join(" ")}
                  style={timing(index)}
                >
                  {piece.text}
                </span>
              </span>
            </React.Fragment>
          ))}
        </p>
      </blockquote>
      {children ? <figcaption>{children}</figcaption> : null}
    </figure>
  );
}
