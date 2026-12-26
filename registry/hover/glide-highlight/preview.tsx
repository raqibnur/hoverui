import { GlideHighlight } from "./glide-highlight";

/**
 * The labels differ in length on purpose: the highlight changes width as well as position. They
 * share one colour, so a label is never caught mid-change while the highlight crosses it.
 */
const items = ["Work", "The studio", "Shop"];

export default function Preview() {
  return (
    <GlideHighlight
      aria-label="Example"
      highlightClassName="bg-[#ffd23f]"
      className="flex rounded-full bg-white p-1.5 font-sans text-[15px] font-semibold text-[#1d1a12] lg:p-2 lg:text-[17px]"
    >
      {items.map((label, i) => (
        <a
          key={label}
          href="#glide-highlight"
          aria-current={i === 0 ? "true" : undefined}
          className={[
            "flex h-11 select-none items-center whitespace-nowrap rounded-full px-3 min-[360px]:px-4 lg:h-12 lg:px-6",
            "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1d1a12]",
          ].join(" ")}
        >
          {label}
        </a>
      ))}
    </GlideHighlight>
  );
}
