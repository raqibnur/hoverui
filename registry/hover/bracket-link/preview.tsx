import { BracketLink } from "./bracket-link";

/** The first lines of a portfolio. Everything is said quietly but the one thing to do. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[420px] font-sans font-semibold tracking-[-0.045em]">
      <p className="text-[7.6cqw] leading-[1.18] opacity-65">
        Ana Reis draws letters
        <br />
        for shops, books and boats.
      </p>
      <a
        href="#bracket-link"
        className={[
          "mt-[4cqw] -ml-4 inline-block select-none whitespace-nowrap rounded-xl px-4 py-2 text-[12.4cqw] leading-[1.1] tracking-[-0.05em]",
          "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
        ].join(" ")}
      >
        <BracketLink activeClassName="text-[#d45a24]">Free from May</BracketLink>
      </a>
    </div>
  );
}
