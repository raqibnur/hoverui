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

/** The install command for the visitor's package manager, remembered from page to page. */
export function InstallCommand({ slug }: { slug: string }) {
  const pm = React.useSyncExternalStore(subscribe, current, () => "npm" as const);
  const command = installCommandFor(pm, slug);
  return (
    <div className="min-w-0">
      <div
        role="group"
        aria-label="Package manager"
        className="inline-flex rounded-full border border-[var(--rule)] bg-[color-mix(in_srgb,var(--rule)_40%,var(--paper))] p-0.5"
      >
        {packageManagers.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pm === p}
            onClick={() => choose(p)}
            className={`${segment(pm === p)} font-mono`}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-start gap-2 rounded-2xl border border-[var(--rule)] bg-[var(--surface)] py-2 pl-4 pr-2">
        <code className="min-w-0 flex-1 py-2 font-mono text-[13px] leading-relaxed [overflow-wrap:anywhere]">
          {command}
        </code>
        <CopyButton text={command} label="install command" className="size-10 rounded-xl" />
      </div>
    </div>
  );
}
