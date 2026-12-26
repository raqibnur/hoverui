import { TumblerPrice } from "./tumbler-price";

/**
 * Both amounts are written out, so nobody has to hover to learn the second one. The digits keep
 * their normal spacing: each one rolls behind its own window, and negative tracking would shave
 * its edge.
 */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[380px]">
      <a
        href="#tumbler-price"
        className={[
          "flex min-h-[208px] w-full flex-col items-center justify-center rounded-[28px] bg-[linear-gradient(#303438,#1b1d1f)] px-4 py-8 font-sans text-white",
          "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#b7f36b]",
        ].join(" ")}
      >
        <span className="text-[17px] text-[#b3babe]">Balance</span>
        <TumblerPrice
          value="$12,480"
          to="$12,569"
          className="mt-2 text-[44px] font-semibold @[290px]:text-[58px] @[350px]:text-[72px]"
        />
        <span className="mt-2 text-[17px] font-medium text-[#b7f36b] tabular-nums">$12,569 on Friday</span>
      </a>
    </div>
  );
}
