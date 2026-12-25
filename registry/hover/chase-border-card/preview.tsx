import { ChaseBorderCard } from "./chase-border-card";

const includes = ["Unlimited projects", "Five teammates", "Your own domain"];

/**
 * The plan you would like people to choose. Its neighbours go without the border. The shadow is
 * the card's own colour, so the light runs just inside the edge and shows up on any page.
 * An outline would do the same, but Safari drops it from a card that has something turning inside.
 */
export default function Preview() {
  return (
    <ChaseBorderCard
      chaseColor="#b9f24a"
      ringWidth={3}
      className="flex w-full max-w-[290px] flex-col rounded-[18px] bg-[#2440e0] p-6 shadow-[0_0_0_5px_#2440e0] font-sans text-white"
    >
      <h3 className="text-[18px] font-medium leading-none">Studio</h3>
      <p className="mt-3 flex items-baseline gap-2.5 leading-none">
        <span className="text-[60px] font-semibold leading-[0.9] tracking-[-0.06em] tabular-nums">$24</span>
        <span className="text-[16px]">a month</span>
      </p>
      <ul role="list" className="mt-5 grid gap-2 text-[16px] leading-tight">
        {includes.map((item) => (
          <li key={item} className="flex items-center gap-2.5">
            <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0" fill="none" stroke="#b9f24a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 8.5 3.5 3.5L13 4.5" />
            </svg>
            {item}
          </li>
        ))}
      </ul>
      <a
        href="#chase-border-card"
        className="mt-6 block select-none rounded-[10px] bg-[#b9f24a] py-3.5 text-center text-[17px] font-semibold leading-none text-[#101c5c] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white"
      >
        Start free trial
      </a>
    </ChaseBorderCard>
  );
}
