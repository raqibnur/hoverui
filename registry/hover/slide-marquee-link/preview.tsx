import { SlideMarqueeLink } from "./slide-marquee-link";

/** The link is yours, and the effect goes inside it: it reads the link's hover and focus. */
export default function Preview() {
  return (
    <a
      href="#slide-marquee-link"
      className={[
        "inline-block select-none whitespace-nowrap rounded-md font-sans text-[40px] font-semibold tracking-[-0.045em] text-[#d6457f] sm:text-[54px]",
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d6457f]",
      ].join(" ")}
    >
      <SlideMarqueeLink arriveClassName="text-[#3f6fe0]">Once more</SlideMarqueeLink>
    </a>
  );
}
