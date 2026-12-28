import { RelayArrowButton } from "./relay-arrow-button";

export default function Preview() {
  return (
    <RelayArrowButton
      type="button"
      className={[
        "h-16 cursor-pointer select-none whitespace-nowrap rounded-full pl-8 pr-2.5 text-lg font-semibold bg-[linear-gradient(#8a4470,#64304f)] text-white focus-visible:ring-[3px] focus-visible:ring-[#b0588f]",
        "shadow-[inset_0_2px_3px_rgb(255_255_255/0.35),inset_0_-4px_8px_rgb(40_5_30/0.35)]",
      ].join(" ")}
      iconClassName="size-11 rounded-full bg-[#ffd0a6] text-xl text-[#5b2c48]"
    >
      See the route
    </RelayArrowButton>
  );
}
