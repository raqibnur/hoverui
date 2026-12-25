"use client";

import * as React from "react";

import { CopyButton } from "@/components/gallery/copy-button";
import { EffectPreview, useLoadNear } from "@/components/gallery/previews";
import {
  type Effect,
  type GroupDensity,
  type UpcomingEffect,
  effects,
  installCommand,
  motionSummary,
} from "@/lib/registry";

/**
 * Stage height per density. Buttons and links are small objects; the card previews are
 * authored at 400x230 and need the extra room to perform unclipped. Written out, not
 * assembled, because Tailwind only generates class names it can read in the source.
 */
const stageHeight: Record<GroupDensity, string> = {
  compact: "min-h-[240px] sm:min-h-[300px]",
  wide: "min-h-[320px] sm:min-h-[360px]",
};

/**
 * Viewfinder marks in the stage's four corners. At rest they sit in quiet --mid; while the
 * tile is hovered or holds focus they close in on the effect and take the charge — the
 * stage "finds focus" on whatever the visitor is pointing at. They frame the effect and
 * never cross it: inset from the walls, pointer-transparent, nothing drawn in the middle.
 *
 * Asymmetric on purpose (docs/MOTION.md G4): in on the out-curve inside the enter band,
 * back out on the spring inside the release band. Scale, not inset, so it stays on the
 * compositor (G12); reduced motion keeps the colour and drops the travel (G10).
 */
function FocusMarks() {
  const corner = "absolute size-3 border-current";
  return (
    <span
      aria-hidden
      className={[
        "pointer-events-none absolute inset-3 text-[color-mix(in_oklch,var(--mid)_55%,transparent)]",
        "[transition:color_420ms_ease,transform_420ms_cubic-bezier(0.34,1.4,0.64,1)]",
        "group-hover/tile:text-[var(--charge)] group-hover/tile:[transform:scale(0.965)] group-hover/tile:[transition:color_220ms_ease,transform_220ms_cubic-bezier(0.23,1,0.32,1)]",
        "group-focus-within/tile:text-[var(--charge)] group-focus-within/tile:[transform:scale(0.965)]",
        "motion-reduce:transform-none!",
      ].join(" ")}
    >
      <span className={`${corner} left-0 top-0 rounded-tl-[6px] border-l border-t`} />
      <span className={`${corner} right-0 top-0 rounded-tr-[6px] border-r border-t`} />
      <span className={`${corner} bottom-0 left-0 rounded-bl-[6px] border-b border-l`} />
      <span className={`${corner} bottom-0 right-0 rounded-br-[6px] border-b border-r`} />
    </span>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One gallery cell: a bezel holding a recessed stage, with a footer strip beneath it.
 *
 *   1. Stage — where the effect performs, uncovered. Nothing animates over it, so hovering
 *      the tile shows the effect and only the effect. It rests in its finished state, never
 *      a stranded hover on touch.
 *   2. Footer — the name, the motion readout (always legible; the gate is the product's
 *      differentiator), the install command copy (persistent, no hover reveal), and the
 *      arrow. The strip is a link to the effect's own page (app/effects/[slug]).
 *
 * Colour stays off at rest. Under the pointer the bezel's nearest edge, the focus marks,
 * the readout and the arrow warm to --charge, and nothing else does (docs/DESIGN.md
 * § Thesis). The edge lighting is `.gallery-tile` in app/globals.css.
 */
export const GalleryTile = React.memo(function GalleryTile({
  effect,
  density,
}: {
  effect: Effect;
  density: GroupDensity;
}) {
  const tile = React.useRef<HTMLElement>(null);
  useLoadNear(tile, effect.slug);
  // Position in the whole set, not within the group: the numbering runs down the page.
  const index = pad(effects.indexOf(effect) + 1);

  return (
    // The tile in use sits above its neighbours, because an effect may reach past its own
    // stage (peek-link's image does) and the copy buttons next door are raised.
    // An odd last tile takes the whole row, so a group never ends on an empty cell.
    // The id gives each tile a real fragment target, so a preview that needs a focusable
    // affordance can link somewhere that exists instead of writing a dead fragment.
    <article
      ref={tile}
      id={effect.slug}
      // On touch the charge anchors to whichever tile is nearest the viewport centre
      // (docs/DESIGN.md § Touch); components/gallery/charge-field.tsx queries this attribute.
      data-charge-anchor=""
      className="gallery-tile group/tile relative hover:z-20 focus-within:z-20 md:last:odd:col-span-2 flex scroll-mt-28 flex-col rounded-[22px] p-1.5"
    >
      <div
        className={`gallery-stage relative flex flex-1 items-center justify-center rounded-2xl border border-[var(--rule)] bg-[var(--paper)] p-4 sm:p-8 shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] ${stageHeight[density]}`}
      >
        <FocusMarks />
        <EffectPreview slug={effect.slug} />
      </div>

      <div className="relative flex items-center gap-3 rounded-b-2xl py-2 pl-2 pr-3 pt-3">
        {/* The channel number: where this effect sits in the set, in the readout's mono. */}
        <span
          aria-hidden
          className="hidden self-stretch border-r border-[var(--rule)] pr-3 sm:block pt-[3px] font-mono text-[11px] tabular-nums leading-none text-[var(--mid)]"
        >
          {index}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-medium tracking-[-0.01em] text-[var(--ink)]">
            {/*
             * Stretched over the whole strip with an ::after, so the name, the readout and the
             * arrow are one target. The copy button sits above the stretch and stays its own.
             */}
            <a
              href={`/effects/${effect.slug}`}
              className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:text-[var(--charge)] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[var(--charge)]"
            >
              {effect.title}
            </a>
          </h3>
          <p className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-[var(--mid)] [transition:color_300ms_cubic-bezier(0.23,1,0.32,1)] group-hover/tile:text-[var(--charge)]">
            {motionSummary(effect.motion)}
          </p>
        </div>
        <CopyButton
          text={installCommand(effect.slug)}
          label={`install command for ${effect.slug}`}
          className="relative z-10 size-8 rounded-full"
        />
        {/* Its hover transform lifts it above the stretched link, so it must not take the click. */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="pointer-events-none mx-[7px] size-[18px] shrink-0 text-[var(--mid)] [transition:color_200ms_cubic-bezier(0.23,1,0.32,1),transform_200ms_cubic-bezier(0.23,1,0.32,1)] group-hover/tile:text-[var(--charge)] group-hover/tile:[transform:translate(2px,-2px)] motion-reduce:transform-none!"
        >
          <path d="M7 17 17 7M8.5 7H17v8.5" />
        </svg>
      </div>
    </article>
  );
});

/**
 * A placeholder for an approved effect that isn't built yet (SCOPE.md). Same bezel so the
 * grid stays aligned, but unmistakably offline: dashed edges, no fill, no live preview, no
 * controls, a flat "signal" line across the stage.
 */
export function GhostTile({
  effect,
  density,
}: {
  effect: UpcomingEffect;
  density: GroupDensity;
}) {
  return (
    <div className="flex flex-col rounded-[22px] border border-dashed border-[var(--rule)] p-1.5">
      <div
        className={`flex flex-1 items-center rounded-2xl border border-dashed border-[var(--rule)] px-8 ${stageHeight[density]}`}
      >
        <span className="h-px flex-1 bg-[var(--rule)]" />
        <span className="px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--mid)]">
          soon
        </span>
        <span className="h-px flex-1 bg-[var(--rule)]" />
      </div>
      <div className="px-3 pb-2 pt-3">
        <h3 className="truncate text-[15px] font-medium text-[var(--mid)]">{effect.title}</h3>
        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-widest text-[var(--mid)]">
          in progress
        </p>
      </div>
    </div>
  );
}
