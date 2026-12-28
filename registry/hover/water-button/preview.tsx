import { WaterButton } from "./water-button";

/** For a page that sells water, a spa, or anything that should feel cool and clean. */
export default function Preview() {
  return (
    <WaterButton
      type="button"
      className="h-[88px] cursor-pointer px-14 text-[25px] font-semibold tracking-[-0.02em] whitespace-nowrap text-white focus-visible:outline-[#0a69dc]"
    >
      Get a refill
    </WaterButton>
  );
}
