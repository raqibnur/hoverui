import { BracketLink } from "./bracket-link";

/** The way out at the foot of a page, set large. */
export default function Preview() {
  return (
    <div className="flex flex-col items-center font-display text-[36px] sm:text-[44px] font-medium leading-none tracking-[-0.04em] text-[var(--ink)]">
      {["Journal", "Studio", "Contact"].map((page) => (
        <a
          key={page}
          href="#bracket-link"
          className="rounded-xl px-4 py-2.5 sm:px-6 [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]"
        >
          <BracketLink activeClassName="text-[var(--charge)]">{page}</BracketLink>
        </a>
      ))}
    </div>
  );
}
