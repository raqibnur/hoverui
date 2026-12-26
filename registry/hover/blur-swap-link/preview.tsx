import { BlurSwapLink } from "./blur-swap-link";

/**
 * The link is yours, and the effect goes inside it: it reads the link's hover and focus. The two
 * phrases are close to the same width, because the wider one sets the size of the box.
 */
export default function Preview() {
  return (
    <a
      href="#blur-swap-link"
      className={[
        "inline-block select-none whitespace-nowrap rounded-md font-sans text-[40px] font-semibold tracking-[-0.045em] text-[#7c5cf0] sm:text-[54px]",
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7c5cf0]",
      ].join(" ")}
    >
      <BlurSwapLink swap="Sleep tight" swapClassName="text-[#d45a24]">
        Good night
      </BlurSwapLink>
    </a>
  );
}
