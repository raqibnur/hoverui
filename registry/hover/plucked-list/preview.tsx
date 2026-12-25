import { PluckedList } from "./plucked-list";

/** Instruments with strings, between strings. */
export default function Preview() {
  return (
    <div className="w-full max-w-[360px] rounded-[28px] bg-[#7a2f1d] px-6 py-5 font-sans text-[#fff0dc]">
      <PluckedList aria-label="Instruments" stringClassName="h-0.5 bg-[#ffc56b]">
        {["Violin", "Viola", "Cello"].map((name) => (
          <a
            key={name}
            href="#plucked-list"
            className={[
              "block select-none rounded-lg py-5 text-center text-[24px] font-semibold leading-none tracking-[-0.03em]",
              "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ffc56b]",
            ].join(" ")}
          >
            {name}
          </a>
        ))}
      </PluckedList>
    </div>
  );
}
