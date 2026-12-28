import { DropStat } from "./drop-stat";

/** One figure worth stopping for, from the row of numbers in the middle of a page. */
export default function Preview() {
  return (
    <a
      href="#drop-stat"
      className="@container block w-full max-w-[250px] rounded-[58px] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
    >
      <DropStat
        value={36}
        passing={[12, 24]}
        digitsClassName="gap-1 text-[132px] leading-[0.73] @[245px]:text-[152px] font-semibold tracking-[-0.03em]"
        floorClassName="h-[45%] bg-[linear-gradient(to_top,#ff6a1f,rgb(255_90_31/0.72)_22%,rgb(255_61_113/0.3)_58%,transparent)]"
        className={[
          "h-[270px] rounded-[58px] bg-white text-[#15110f] dark:bg-[#0b0a0c] dark:text-white",
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] dark:after:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.13),inset_0_10px_24px_-10px_rgb(255_255_255/0.22)]",
        ].join(" ")}
      >
        <p className="pt-9 text-center text-[17px] font-medium tracking-[-0.01em]">
          <span className="opacity-60">hours</span> to your door
        </p>
      </DropStat>
    </a>
  );
}
