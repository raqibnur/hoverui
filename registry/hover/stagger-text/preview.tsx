import { StaggerText } from "./stagger-text";

/** The letters go down one after another, like keys. */
export default function Preview() {
  return (
    <a
      href="#stagger-text"
      className={[
        "block select-none whitespace-nowrap rounded-xl px-3 py-2 font-sans text-[56px] font-semibold leading-[1.1] tracking-[-0.05em] text-[#0f8a8a] sm:text-[72px]",
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
      ].join(" ")}
    >
      <StaggerText>Piano</StaggerText>
    </a>
  );
}
