import { FileDrawer } from "./file-drawer";

/**
 * Case studies, filed. The name is on the tab and the job just under it, so the drawer reads
 * while it is shut. The last line is further down, where it only shows once a file is up and
 * the ones in front have tipped away. Both go on the side that the next tab leaves clear.
 *
 * The colours are literal, standing in for card stock, so they look the same on both stages.
 */
const files = [
  { name: "Halden Ferry", job: "Identity", more: "9 boats", stock: "#e0b04a", tab: "left-0", note: "right-3 text-right" },
  { name: "Museum of Salt", job: "Signage", more: "64 signs", stock: "#d97b5c", tab: "left-[19%]", note: "left-3" },
  { name: "Night Trains", job: "Campaign", more: "5 cities", stock: "#8db3a2", tab: "left-[38%]", note: "left-3" },
  { name: "Orchard Radio", job: "Website", more: "1 dial", stock: "#efe2c4", tab: "left-[57%]", note: "left-3" },
];

/** The inside curve where a tab meets its file. */
function Flare({ stock, side }: { stock: string; side: "left" | "right" }) {
  return (
    <span
      aria-hidden
      className={`absolute bottom-0 size-2 ${side === "left" ? "right-full" : "left-full"}`}
      style={{
        background: `radial-gradient(circle at ${side === "left" ? "0 0" : "100% 0"}, transparent 7.5px, ${stock} 8px)`,
      }}
    />
  );
}

export default function Preview() {
  return (
    <div className="w-full max-w-[320px]">
      {/* Trims the files where they go down into the drawer, and not where they come up. */}
      <div className="px-3 pt-6 [clip-path:inset(-2rem_0_0)]">
        <FileDrawer className="h-[200px]">
          {files.map(({ name, job, more, stock, tab, note }, i) => (
            <li key={name} className={i > 0 ? "-mt-[88px]" : undefined}>
              <a
                href="#file-drawer"
                className="group relative block h-[132px] pt-6 text-[#1c1712] [filter:drop-shadow(0_-1px_2px_rgb(0_0_0/0.22))] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none"
              >
                <span
                  className={`absolute top-0 flex h-6 w-[43%] items-center justify-center whitespace-nowrap rounded-t-lg pt-0.5 text-[12px] font-medium leading-none tracking-[-0.01em] group-focus-visible:underline group-focus-visible:decoration-2 group-focus-visible:underline-offset-[3px] ${tab}`}
                  style={{ background: stock }}
                >
                  {name}
                  {i > 0 && <Flare stock={stock} side="left" />}
                  {i < files.length - 1 && <Flare stock={stock} side="right" />}
                </span>
                <span
                  className={[
                    "relative block h-full rounded-lg group-focus-visible:ring-2 group-focus-visible:ring-inset group-focus-visible:ring-[#1c1712]",
                    // Square under a tab that sits at the very edge, so the two are one shape.
                    i === 0 ? "rounded-tl-none" : "",
                    i === files.length - 1 ? "rounded-tr-none" : "",
                  ].join(" ")}
                  style={{ background: stock }}
                >
                  <span className={`absolute top-2.5 font-mono text-[10px] leading-none ${note}`}>
                    {job}
                  </span>
                  <span className={`absolute top-[45px] font-mono text-[10px] leading-none ${note}`}>
                    {more}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </FileDrawer>
      </div>
      {/* The front of the drawer: a label in its holder, and a pull. */}
      <div className="relative flex h-14 flex-col items-center justify-center gap-1.5 rounded-lg border border-[var(--rule)] bg-[var(--surface)] shadow-[0_-3px_8px_-3px_rgb(0_0_0/0.25)]">
        <span className="rounded-[3px] border border-[var(--rule)] bg-[var(--paper)] px-2.5 py-1 font-mono text-[10px] uppercase leading-none tracking-widest text-[var(--mid)]">
          Selected work
        </span>
        <span aria-hidden className="h-1.5 w-12 rounded-full bg-[var(--mid)] opacity-50" />
      </div>
    </div>
  );
}
