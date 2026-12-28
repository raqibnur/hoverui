import { FileDrawer } from "./file-drawer";

/**
 * Case studies, filed. The tabs keep to the right, clear of the titles. The last line only shows
 * once a file is up, so it is only an extra.
 */
const files = [
  { name: "Halden Ferry", job: "Identity", more: "Nine boats, one flag", stock: "#ffc93c", tab: "@[370px]:left-[45%]" },
  { name: "Museum of Salt", job: "Signage", more: "64 signs, no arrows", stock: "#ff7d5c", tab: "@[370px]:left-[56%]" },
  { name: "Night Trains", job: "Campaign", more: "Five cities by morning", stock: "#8fd6b4", tab: "@[370px]:left-[67%]" },
  { name: "Orchard Radio", job: "Website", more: "A site with one dial", stock: "#c3b3ff", tab: "@[370px]:left-[78%]" },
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
    <div className="@container w-full max-w-[400px]">
      <div className="w-full font-sans">
        {/* Trims the files where they go down into the drawer, and not where they come up. */}
        <div className="px-3 pt-5 [clip-path:inset(-2rem_0_0)] @[370px]:px-4">
          <FileDrawer aria-labelledby="selected-work" className="h-[214px]">
            {files.map(({ name, job, more, stock, tab }, i) => (
              <li key={name} className={i > 0 ? "-mt-[98px]" : undefined}>
                <a
                  href="#file-drawer"
                  className="group relative block h-[146px] select-none pt-[22px] text-[#1b1530] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none"
                >
                  <span
                    className={`absolute left-[70%] top-0 flex h-[23px] w-[30%] @[370px]:w-[22%] items-center justify-center whitespace-nowrap rounded-t-[7px] pt-0.5 text-[12px] font-medium leading-none @[370px]:text-[14px] ${tab}`}
                    style={{ background: stock }}
                  >
                    {job}
                    <Flare stock={stock} side="left" />
                    {i < files.length - 1 && (
                      <span className="@max-[370px]:hidden">
                        <Flare stock={stock} side="right" />
                      </span>
                    )}
                  </span>
                  <span
                    className={[
                      "relative block h-full rounded-[7px] px-4 pt-[6px] group-focus-visible:ring-2 group-focus-visible:ring-inset group-focus-visible:ring-[#1b1530]",
                      // Square under a tab that sits at the very edge, so the two are one shape.
                      i === files.length - 1 ? "rounded-tr-none" : "@max-[370px]:rounded-tr-none",
                    ].join(" ")}
                    style={{ background: stock }}
                  >
                    <span className="block whitespace-nowrap text-[18px] font-semibold leading-[26px] tracking-[-0.045em] @[290px]:text-[21px] @[370px]:text-[26px]">{name}</span>
                    <span className="mt-[19px] block text-[15px] leading-none">{more}</span>
                  </span>
                </a>
              </li>
            ))}
          </FileDrawer>
        </div>
        {/* The front of the drawer, which is the heading of the section. */}
        <div className="relative flex h-[62px] items-center justify-between rounded-[10px] bg-[#2b1d6e] px-4 text-white @[370px]:px-5">
          <h3 id="selected-work" className="whitespace-nowrap text-[18px] font-semibold tracking-[-0.04em] @[370px]:text-[21px]">Selected work</h3>
          <a
            href="#file-drawer"
            className="select-none whitespace-nowrap rounded-[6px] px-2 py-[11px] text-[15px] leading-[22px] @[370px]:text-[16px] underline decoration-2 underline-offset-4 [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            See all 24
          </a>
        </div>
      </div>
    </div>
  );
}
