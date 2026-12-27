import { HingeCard } from "./hinge-card";

/** The room, in three facts. */
const room = [
  ["Humidity", "46%"],
  ["Air", "Fresh"],
  ["Today", "$1.20"],
];

/**
 * A room and the weather outside it. The card is the door: warm on the cover, and the cold behind.
 * For a smart home, a travel app, or anything with one figure up front and more behind it.
 */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[348px]">
      <HingeCard
        as="a"
        href="#hinge-card"
        angle={60}
        className="h-[216px] w-full select-none rounded-[18px] focus-visible:ring-[#d94a00] @[330px]:h-[260px] @[330px]:rounded-[22px]"
        coverClassName={[
          "bg-[#0e0c0c] bg-[radial-gradient(120%_90%_at_12%_108%,#6b2408,transparent_62%)] p-4 text-white @[330px]:p-[22px]",
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_#ffffff24] after:content-['']",
        ].join(" ")}
        insideClassName="bg-[linear-gradient(170deg,#8fb4cb,#d3e2ea)] text-[#0f2029]"
        inside={
          <span className="flex h-full items-stretch justify-between px-3 py-4 @[330px]:px-[18px] @[330px]:py-[22px]">
            <span className="flex flex-col justify-between">
              <span className="text-[12px] font-medium tracking-[-0.01em] @[330px]:text-[15px]">Outside</span>
              <span>
                <span className="block text-[44px] leading-[0.8] font-medium tracking-[-0.06em] @[330px]:text-[60px]">
                  9°
                </span>
                <span className="mt-3 block text-[12px] leading-none font-medium tracking-[-0.01em] @[330px]:mt-4 @[330px]:text-[15px]">
                  Feels 6°
                </span>
              </span>
            </span>
            <span className="flex flex-col items-end justify-between text-right">
              <svg viewBox="0 0 40 40" aria-hidden className="w-9 @[330px]:w-[46px]">
                <path d="M11 25a8 8 0 0 1-.7-16A11 11 0 0 1 31 11.5 7 7 0 0 1 30.5 25Z" fill="currentColor" />
                <path d="m13 30-2 5M21 30l-2 5M29 30l-2 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
              <span className="text-[12px] leading-[1.15] font-medium tracking-[-0.01em] @[330px]:text-[15px]">
                Rain
                <br />
                by six
                <span className="mt-2 block opacity-70">Wind 14</span>
              </span>
            </span>
          </span>
        }
      >
        <span className="flex h-full flex-col justify-between">
          <span className="flex items-start justify-between">
            <span className="text-[60px] leading-[0.76] font-medium tracking-[-0.065em] @[330px]:text-[88px]">21°</span>
            <span className="text-right text-[13px] leading-tight font-medium tracking-[-0.01em] @[330px]:text-[16px]">
              Living room
              <span className="block text-white/60">Warm enough</span>
            </span>
          </span>
          <span className="flex justify-between border-t border-white/12 pt-3 @[330px]:pt-3.5">
            {room.map(([label, value]) => (
              <span key={label} className="text-[14px] leading-tight font-medium tracking-[-0.02em] @[330px]:text-[18px]">
                <span className="block text-[11px] tracking-[-0.01em] text-white/60 @[330px]:text-[13px]">{label}</span>
                {value}
              </span>
            ))}
          </span>
          {/* The heating, on until ten. */}
          <span className="relative flex h-9 items-center justify-end rounded-full bg-white/8 pr-4 shadow-[inset_0_1px_2px_#00000080] @[330px]:h-11">
            <span className="absolute inset-y-0 left-0 flex w-[60%] items-center justify-end rounded-full bg-[linear-gradient(90deg,#ffc246,#ff8a24_55%,#ff4d12)] pr-2.5 shadow-[0_0_22px_#ff6a1f99,inset_0_1px_0_#ffffff8c,inset_0_-6px_10px_#c42d0066] @[330px]:pr-3">
              <svg viewBox="0 0 24 24" aria-hidden className="w-[18px] @[330px]:w-[22px]" fill="#fff">
                <path d="M12.5 1.5c.6 4.2 6.5 6.6 6.5 13a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5.2 1.6.8 2.6 1.9 3.2C9.5 7.5 10.5 4 12.5 1.5Z" />
              </svg>
            </span>
            <span className="text-[12px] font-medium text-white/65 tabular-nums @[330px]:text-[14px]">to 22:00</span>
          </span>
        </span>
      </HingeCard>
    </div>
  );
}
