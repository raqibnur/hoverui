import { CutWord } from "./cut-word";

/** The line inside says where the word is, so opening it is worth doing. */
export default function Preview() {
  return (
    <div className="flex flex-col items-center font-display text-[56px] font-semibold leading-none tracking-tight text-[var(--ink)]">
      {[
        ["Lisbon", "38.72° N 9.14° W"],
        ["Kyoto", "35.01° N 135.77° E"],
      ].map(([city, at]) => (
        <a
          key={city}
          href="#cut-word"
          className="rounded-xl p-2.5 [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]"
        >
          <CutWord
            inside={at}
            insideClassName="font-mono text-[11px] font-normal tracking-wider text-[var(--charge)]"
          >
            {city}
          </CutWord>
        </a>
      ))}
    </div>
  );
}
