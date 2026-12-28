import { SplitAddress } from "./split-address";

/** The last section of a page, where the one thing left to do is write. */
export default function Preview() {
  return (
    <div className="@container flex w-full justify-center">
      <SplitAddress
        href="#split-address"
        parts={[
          { text: "hello", label: "Say hi, or send us an idea" },
          { text: "@" },
          { text: "hoverui", label: "Hover effects for React" },
          { text: ".com", label: "Free to copy" },
        ]}
        chosenClassName="text-[#c94400] dark:text-[#ff7a3d]"
        labelClassName="text-[15px] font-medium tracking-normal"
        className={[
          "rounded-md px-3 text-[26px] leading-none font-semibold tracking-[-0.04em] @[340px]:text-[36px] @[420px]:text-[44px]",
          "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
        ].join(" ")}
      />
    </div>
  );
}
