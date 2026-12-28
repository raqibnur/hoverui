import { CompassCard } from "./compass-card";

/** Dusk over the card: rose and pale at the top, blue across the middle, black under the words. */
const dusk =
  "bg-[radial-gradient(60%_42%_at_66%_-6%,rgb(196_176_172/0.75),transparent),radial-gradient(50%_46%_at_14%_-4%,rgb(150_92_106/0.8),transparent),radial-gradient(46%_44%_at_4%_40%,rgb(52_92_138/0.6),transparent),radial-gradient(44%_50%_at_100%_36%,rgb(92_122_160/0.55),transparent),linear-gradient(#6f6673,#46556a_24%,#26313f_42%,#131622_62%,#0b0c12_82%)]";

/** A feature card. The needles make the point of the heading: move, and all of them face you. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[440px]">
      <CompassCard
        as="a"
        href="#compass-card"
        draggable={false}
        columns={20}
        rows={14}
        rest={{ x: 0.5, y: 4 / 14 }}
        lowest={7 / 14}
        activeColor="#fff"
        // The field covers the card, and is gone before the words.
        needleClassName="text-white motion-reduce:text-white/60 [mask-image:linear-gradient(#000_50%,transparent_60%)]"
        className={`h-[304px] w-full select-none rounded-[24px] ${dusk} font-sans text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] focus-visible:ring-[3px] focus-visible:ring-[#7f9cc4] focus-visible:ring-offset-2 focus-visible:ring-offset-white`}
      >
        <span className="absolute inset-x-0 bottom-0 px-3 pb-6 text-center">
          <span className="block text-[clamp(20px,9cqw,31px)] leading-[1.06] font-semibold tracking-[-0.035em]">
            Get everyone facing
            <br />
            the same way
          </span>
          <span className="mt-2 block text-[clamp(13px,5cqw,15px)] leading-snug text-white/70">
            Shared goals for growing teams.
          </span>
        </span>
      </CompassCard>
    </div>
  );
}
