"use client";

import * as React from "react";

import { segment } from "@/components/effect/segment";
import { CopyButton } from "@/components/gallery/copy-button";
import { type PackageManager, installCommandFor, packageManagers } from "@/lib/registry";

const PM_KEY = "hoverui-pm";

/** Kept here too, so the choice still holds for the visit when storage is blocked. */
let picked: PackageManager | null = null;
const listeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};

const current = (): PackageManager => {
  if (picked) return picked;
  try {
    const saved = localStorage.getItem(PM_KEY) as PackageManager | null;
    if (saved && packageManagers.includes(saved)) return saved;
  } catch {}
  return "npm";
};

const choose = (next: PackageManager) => {
  picked = next;
  try {
    localStorage.setItem(PM_KEY, next);
  } catch {}
  listeners.forEach((notify) => notify());
};

/**
 * The install command for the visitor's package manager, remembered from page to page. Copying it is
 * the one main action of an effect's page.
 */
export function InstallCommand({ slug }: { slug: string }) {
  const pm = React.useSyncExternalStore(subscribe, current, () => "npm" as const);
  const command = installCommandFor(pm, slug);
  return (
    <div className="min-w-0">
      <div
        role="group"
        aria-label="Package manager"
        className="grid grid-cols-4 rounded-full border border-[var(--rule)] bg-[color-mix(in_srgb,var(--rule)_40%,var(--paper))] p-0.5"
      >
        {packageManagers.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pm === p}
            onClick={() => choose(p)}
            className={`${segment(pm === p)} py-1.5 font-mono pointer-coarse:py-3`}
          >
            {p}
          </button>
        ))}
      </div>
      <code className="mt-2 block rounded-2xl border border-[var(--rule)] bg-[var(--paper)] px-4 py-3 font-mono text-xs leading-relaxed [overflow-wrap:anywhere]">
        {command}
      </code>
      <CopyButton
        solid
        text={command}
        label="install command"
        className="mt-2 h-11 w-full rounded-full text-sm font-medium"
      >
        Copy install command
      </CopyButton>
    </div>
  );
}
