import { TumblerPrice } from "./tumbler-price";

/** Both prices are written out below, so nobody has to hover to learn the lower one. */
export default function Preview() {
  return (
    <a
      href="#tumbler-price"
      className="block rounded-xl px-5 py-4 text-[var(--ink)] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]"
    >
      <span className="block font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        Three-day pass
      </span>
      <TumblerPrice
        value="$1,290"
        to="$1,075"
        className="mt-1 font-display text-[60px] font-semibold tracking-tight"
      />
      <span className="mt-1 block text-sm text-[var(--mid)]">$1,075 if you book by 1 March</span>
    </a>
  );
}
