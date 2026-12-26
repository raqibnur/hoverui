import { BracketLink } from "./bracket-link";

export default function Preview() {
  return (
    <a
      href="#bracket-link"
      className={[
        "block select-none whitespace-nowrap rounded-xl px-6 py-3 font-sans text-[44px] font-semibold leading-[1.1] tracking-[-0.05em] sm:text-[58px]",
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
      ].join(" ")}
    >
      <BracketLink activeClassName="text-[#d45a24]">Say hello</BracketLink>
    </a>
  );
}
