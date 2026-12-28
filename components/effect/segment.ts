/** Shared by the page's segmented controls: the tabs, the files and the package manager. */
export const segment = (active: boolean) =>
  [
    "rounded-full px-3 py-1 text-xs font-medium",
    "[transition:color_200ms_cubic-bezier(0.23,1,0.32,1),background-color_200ms_cubic-bezier(0.23,1,0.32,1),box-shadow_200ms_cubic-bezier(0.23,1,0.32,1)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]",
    active
      ? "bg-[var(--surface)] text-[var(--ink)] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--rule)]"
      : "text-[var(--mid)] hover:text-[var(--charge)]",
  ].join(" ");
