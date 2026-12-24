"use client";

import * as React from "react";

import { type EffectGroup, type EffectTouch, groups } from "@/lib/registry";

export type Filters = {
  query: string;
  group: EffectGroup | null;
  touch: Exclude<EffectTouch, "rest"> | null;
};

export const noFilters: Filters = { query: "", group: null, touch: null };

const touchTypes = [
  { id: "press", label: "Press" },
  { id: "slide", label: "Slide" },
  { id: "scroll", label: "Scroll" },
] as const;

/** Same colour rules as the rest of the page: achromatic at rest, --charge under the pointer. */
const chip = (on: boolean) =>
  [
    "rounded-full border px-3 py-1.5 text-[13px] font-medium",
    "[transition:color_200ms_ease,background-color_200ms_ease,border-color_200ms_ease,transform_140ms_cubic-bezier(0.23,1,0.32,1)]",
    "active:[transform:scale(0.97)] motion-reduce:active:transform-none",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]",
    on
      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
      : "border-[var(--rule)] bg-[var(--surface)] text-[var(--mid)] hover:text-[var(--charge)]",
  ].join(" ");

/**
 * Search by name, narrow by group, narrow by how an effect plays on a phone. The chips are
 * toggles: pressing the active one clears it, so there is no "All" to explain.
 */
export function FilterBar({
  filters,
  onChange,
  found,
  total,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  found: number;
  total: number;
}) {
  const input = React.useRef<HTMLInputElement>(null);
  const active = filters.query !== "" || filters.group !== null || filters.touch !== null;

  return (
    <search aria-label="Find an effect" className="block">
      <div className="flex flex-col gap-x-6 gap-y-4 lg:flex-row lg:items-center">
        <div className="relative min-w-0 sm:max-w-sm lg:flex-1">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--mid)]"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          {/* 16px on phones: anything smaller makes iOS zoom the page on focus. */}
          <input
            ref={input}
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            // Results are already showing, so the phone keyboard's search key only has to go away.
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            aria-label="Search effects"
            placeholder="Search effects"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            className="h-11 w-full rounded-full border border-[var(--rule)] bg-[var(--surface)] pl-11 pr-4 text-base text-[var(--ink)] placeholder:text-[var(--mid)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)] sm:text-sm [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <div role="group" aria-label="Group" className="flex flex-wrap gap-1.5">
          {groups.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filters.group === id}
              onClick={() => onChange({ ...filters, group: filters.group === id ? null : id })}
              className={chip(filters.group === id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-labelledby="filter-touch" className="flex flex-wrap items-center gap-1.5">
          <span id="filter-touch" className="mr-1.5 text-[13px] text-[var(--mid)]">
            On touch
          </span>
          {touchTypes.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filters.touch === id}
              onClick={() => onChange({ ...filters, touch: filters.touch === id ? null : id })}
              className={chip(filters.touch === id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* The status line is always mounted so its first count is announced too. */}
      <div className={active ? "mt-5 flex items-center gap-4" : undefined}>
        <p role="status" className="text-sm tabular-nums text-[var(--mid)]">
          {active ? (
            <>
              <span className="text-[var(--ink)]">{found}</span> of {total} effects
            </>
          ) : null}
        </p>
        {active ? (
          <button
            type="button"
            onClick={() => {
              onChange(noFilters);
              // This button is about to go, so hand focus on rather than dropping it.
              input.current?.focus({ preventScroll: true });
            }}
            className={chip(false)}
          >
            Clear
          </button>
        ) : null}
      </div>
    </search>
  );
}
