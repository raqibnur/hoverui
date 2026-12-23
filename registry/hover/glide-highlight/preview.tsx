"use client";

import { GlideHighlight } from "./glide-highlight";

/**
 * A site header's nav, which is where this effect earns its place. The labels differ in
 * length on purpose: the highlight has to change width as well as position, and equal labels
 * would hide half of what it does.
 */
const items = ["Work", "Case studies", "Studio", "Contact"];

export default function Preview() {
  return (
    <GlideHighlight
      aria-label="Example"
      highlightClassName="bg-[color-mix(in_oklab,var(--ink)_11%,transparent)]"
      className="flex rounded-full border border-[var(--rule)] bg-[var(--surface)] p-1 text-[13px] font-medium sm:text-sm"
    >
      {items.map((label, i) => (
        <a
          key={label}
          href="#glide-highlight"
          aria-current={i === 0 ? "true" : undefined}
          className={[
            "whitespace-nowrap rounded-full px-3 py-2 sm:px-4",
            // Four labels do not fit a phone-width stage, so the last one steps aside.
            i === items.length - 1 ? "hidden sm:block" : "",
            // One text colour throughout, so a label is never caught mid-change while the
            // highlight is halfway across it.
            "text-[var(--ink)]",
            // G11: the item is the pressable thing, so the press response lives on it.
            "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]",
          ].join(" ")}
        >
          {label}
        </a>
      ))}
    </GlideHighlight>
  );
}
