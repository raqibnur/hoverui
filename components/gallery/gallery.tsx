"use client";

import * as React from "react";
import { flushSync } from "react-dom";

import { FilterBar, type Filters, noFilters } from "@/components/gallery/filter-bar";
import { GalleryTile, GhostTile } from "@/components/gallery/tile";
import {
  type Effect,
  effects,
  groupProgress,
  groups,
  upcomingInGroup,
} from "@/lib/registry";

const pad = (n: number) => String(n).padStart(2, "0");

const groupLabels = new Map(groups.map((group) => [group.id, group.label]));

/** What the search box reads: the name, the slug, the group and the one-line description. */
const searchText = new Map(
  effects.map((effect) => [
    effect.slug,
    [effect.title, effect.slug, groupLabels.get(effect.group), effect.description]
      .join(" ")
      .toLowerCase(),
  ]),
);

/** Every word typed has to appear somewhere, in any order. */
function matches(effect: Effect, { query, group, touch }: Filters) {
  if (group && effect.group !== group) return false;
  if (touch && effect.touch !== touch) return false;
  const text = searchText.get(effect.slug) ?? "";
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

const SAVED = "hoverui-filters";

/** What Back should bring the gallery back to, or null when the visitor arrived any other way. */
function savedView(): { filters: Filters; y: number } | null {
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (entry?.type !== "back_forward") return null;
  try {
    return JSON.parse(sessionStorage.getItem(SAVED) ?? "null");
  } catch {
    return null;
  }
}

/**
 * One section per group, driven entirely by lib/registry.ts — sections fill in as
 * effects ship and the page never fabricates a tile. The same `groups` array feeds the nav in
 * components/site/site-header.tsx, so the two cannot disagree about what exists.
 *
 * Two columns at every width that fits them, with an odd last tile spanning both so a group
 * never ends on an empty cell. It gives every stage enough room that the effect is the
 * thing you see first, not the grid.
 */
export function Gallery() {
  const [filters, setFilters] = React.useState(noFilters);
  const filtering = filters.query.trim() !== "" || filters.group !== null || filters.touch !== null;
  const found = effects.filter((effect) => matches(effect, filters));

  // Leaving for an effect's page and pressing Back should land on the same filtered list. The
  // browser usually keeps the whole page in memory; this covers the times it does not.
  const restoredY = React.useRef<number | null>(null);
  React.useEffect(() => {
    const view = savedView();
    if (!view) return;
    restoredY.current = view.y;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the server cannot know this
    setFilters({ ...noFilters, ...view.filters });
  }, []);
  React.useLayoutEffect(() => {
    // The browser restored its scroll against the unfiltered list, so place it again.
    if (restoredY.current !== null && filters !== noFilters) {
      window.scrollTo({ top: restoredY.current, behavior: "instant" });
      restoredY.current = null;
    }
    const save = () => {
      try {
        const view = filtering ? { filters, y: window.scrollY } : null;
        sessionStorage.setItem(SAVED, JSON.stringify(view));
      } catch {}
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, [filters, filtering]);

  // The header links to sections by fragment, and a filter can have removed the target. Bring
  // everything back before the browser follows the link, so the jump always lands.
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href*="#"]') : null;
      const id = link?.pathname === location.pathname ? link.hash.slice(1) : null;
      if (id && !document.getElementById(id)) flushSync(() => setFilters(noFilters));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <div id="gallery" className="scroll-mt-24 space-y-10 pb-28 sm:space-y-12">
      <FilterBar
        filters={filters}
        onChange={setFilters}
        found={found.length}
        total={effects.length}
      />

      {found.length === 0 ? (
        <p className="py-16 text-center text-[var(--mid)]">
          No effect matches that. Try fewer words, or clear the filters.
        </p>
      ) : null}

      <div className="space-y-20 empty:hidden sm:space-y-24">
        {groups.map((group) => {
          const items = found.filter((effect) => effect.group === group.id);
          const soon = filtering ? [] : upcomingInGroup(group.id);
          if (!items.length && !soon.length) return null;
          const { built, planned } = groupProgress(group.id);
          return (
            <section key={group.id} aria-labelledby={`group-${group.id}`} className="group/section">
              <div className="flex items-end justify-between gap-4">
                {/* These ids are what the nav links to; scroll-mt clears the sticky header. */}
                <h2
                  id={`group-${group.id}`}
                  className="scroll-mt-28 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-[1.75rem]"
                >
                  {group.label}{" "}
                  {/*
                   * The count in brackets. It rests in --mid and warms to --charge only while
                   * the pointer is somewhere in the section — the brand stays a function of the
                   * cursor even in the headings.
                   */}
                  <span className="font-sans font-medium tabular-nums text-[var(--mid)] [transition:color_300ms_cubic-bezier(0.23,1,0.32,1)] group-hover/section:text-[var(--charge)]">
                    <span className="sr-only">(</span>[{pad(items.length)}]<span className="sr-only"> effects)</span>
                  </span>
                </h2>
                {/* built / planned — the finite set stays visible even while it fills in. */}
                {filtering ? null : (
                  <span className="pb-1 font-mono text-xs tabular-nums text-[var(--mid)]">
                    <span className="text-[var(--ink)]">{pad(built)}</span> / {pad(planned)} shipped
                  </span>
                )}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
                {items.map((effect) => (
                  <GalleryTile
                    key={effect.slug}
                    effect={effect}
                    density={group.density}
                  />
                ))}
                {soon.map((effect) => (
                  <GhostTile key={effect.slug} effect={effect} density={group.density} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
