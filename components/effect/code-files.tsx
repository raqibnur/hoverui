"use client";

import * as React from "react";

import { segment } from "@/components/effect/segment";
import { CopyButton } from "@/components/gallery/copy-button";

export type CodeFile = {
  name: string;
  /** What is being copied, for the button's accessible name. */
  label: string;
  code: string;
  /** One line above the code, where it needs saying what to do with it. */
  note?: string;
};

/**
 * The files behind the Code tab, one at a time. Never pasted and never coloured by a dependency.
 * The gutter is its own column, so selecting the code does not select the line numbers. All of
 * them are in the page's HTML, shown or not.
 */
export function CodeFiles({ files }: { files: CodeFile[] }) {
  const [open, setOpen] = React.useState(0);
  return (
    <>
      <div className="flex items-center justify-between gap-3 border-y border-[var(--rule)] py-1.5 pl-3 pr-3">
        <div role="group" aria-label="File" className="-my-1 flex min-w-0 gap-1 overflow-x-auto py-1">
          {files.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={open === i}
              onClick={() => setOpen(i)}
              className={`${segment(open === i)} whitespace-nowrap py-1.5 font-mono pointer-coarse:py-3`}
            >
              {name}
            </button>
          ))}
        </div>
        <CopyButton
          text={files[open].code}
          label={files[open].label}
          className="h-9 rounded-full px-3 text-xs"
        >
          Copy
        </CopyButton>
      </div>
      {files.map(({ name, code, note }, i) => {
        const lines = code.replace(/\n$/, "").split("\n");
        return (
          <div key={name} hidden={open !== i} className="flex min-h-0 flex-1 flex-col [&[hidden]]:hidden">
            {note ? (
              <p className="border-b border-[var(--rule)] px-5 py-3 text-pretty text-xs leading-relaxed text-[var(--mid)]">
                {note}
              </p>
            ) : null}
            <div
              role="region"
              aria-label={`${name}, ${lines.length} lines`}
              tabIndex={0}
              className="min-h-0 flex-1 overflow-auto rounded-b-[21px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--charge)]"
            >
              <pre className="flex min-w-max py-4 font-mono text-[12.5px] leading-[1.7]">
                <span
                  aria-hidden
                  className="sticky left-0 select-none whitespace-pre bg-[var(--paper)] px-4 text-right tabular-nums text-[var(--mid)]"
                >
                  {lines.map((_, n) => n + 1).join("\n")}
                </span>
                <code className="pr-6">{code}</code>
              </pre>
            </div>
          </div>
        );
      })}
    </>
  );
}
