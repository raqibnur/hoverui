import { SiblingRecede } from "./sibling-recede";

/** A menu that fills the screen. The words shrink towards the left, so that edge stays straight. */
export default function Preview() {
  return (
    <nav aria-label="Menu" className="@container w-full max-w-[400px]">
      <SiblingRecede step={0.09} farOpacity={0.55} className="font-sans font-semibold">
        {["Breakfast", "Lunch", "Dinner", "Drinks"].map((name) => (
          <li key={name} className="[transform-origin:0%_50%]">
            <a
              href="#sibling-recede"
              className="-mx-2 block select-none rounded-lg px-2 pb-[0.14em] text-[50px] leading-[0.98] tracking-[-0.065em] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current @[340px]:text-[66px]"
            >
              {name}
            </a>
          </li>
        ))}
      </SiblingRecede>
    </nav>
  );
}
