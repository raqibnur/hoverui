import { FileDrawer } from "./file-drawer";

/**
 * Case studies, filed. The colours are literal, standing in for card stock, so they look the
 * same on both stages. The front of the drawer is only a box that covers the last file.
 */
const files: [string, string, string][] = [
  ["Halden Ferry", "2023", "#d9a441"],
  ["Museum of Salt", "2024", "#cf6f4e"],
  ["Night Trains", "2025", "#7d9c8c"],
  ["Orchard Radio", "2026", "#e4d6b8"],
];

/** The tabs step across, as they do on real ones, so none hides the one behind. */
const steps = ["ml-0", "ml-[22%]", "ml-[44%]", "ml-[66%]"];

export default function Preview() {
  return (
    <div className="w-full max-w-[320px]">
      <div className="overflow-hidden px-4 pt-6">
        <FileDrawer className="h-[182px]">
          {files.map(([name, year, stock], i) => (
            <li key={name} className={i > 0 ? "-mt-[84px]" : undefined}>
              <a
                href="#file-drawer"
                className="group block h-[128px] text-[#1c1712] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none"
              >
                <span
                  className={`block h-3 w-[30%] rounded-t-md ${steps[i]}`}
                  style={{ background: stock }}
                />
                <span
                  className="flex h-[116px] justify-between rounded-md px-3 pt-2 text-[13px] font-medium leading-none shadow-[0_-1px_0_rgb(255_255_255/0.25)_inset,0_-6px_12px_-8px_rgb(0_0_0/0.45)] group-focus-visible:ring-2 group-focus-visible:ring-inset group-focus-visible:ring-[#1c1712]"
                  style={{ background: stock }}
                >
                  <span>{name}</span>
                  <span className="font-mono text-[11px] font-normal tabular-nums">{year}</span>
                </span>
              </a>
            </li>
          ))}
        </FileDrawer>
      </div>
      <div className="relative flex h-11 items-center justify-center rounded-md border border-[var(--rule)] bg-[var(--surface)] font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        Selected work
      </div>
    </div>
  );
}
