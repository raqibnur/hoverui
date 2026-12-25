import { DrawUnderline } from "./draw-underline";

/** Two links, so that sweeping across the pair draws one line rightward and the next leftward. */
export default function Preview() {
  return (
    <div className="flex items-baseline gap-7 font-sans text-[34px] font-semibold tracking-[-0.04em] sm:gap-10 sm:text-[44px]">
      {["Work", "Journal"].map((label) => (
        <DrawUnderline
          key={label}
          as="a"
          href="#draw-underline"
          thickness={5}
          offset="-0.04em"
          color="#e0503a"
          className="select-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#e0503a]"
        >
          {label}
        </DrawUnderline>
      ))}
    </div>
  );
}
