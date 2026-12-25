import { SiblingRecede } from "./sibling-recede";

/** Five, so that pointing at the middle one bends the list away in both directions. */
const services = ["Identity", "Packaging", "Wayfinding", "Editorial", "Exhibitions"];

export default function Preview() {
  return (
    <SiblingRecede className="font-sans text-[32px] font-semibold leading-none tracking-[-0.045em]">
      {services.map((label) => (
        <li key={label}>
          <a
            href="#sibling-recede"
            className={[
              "block select-none rounded-lg px-3 py-1.5",
              "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
            ].join(" ")}
          >
            {label}
          </a>
        </li>
      ))}
    </SiblingRecede>
  );
}
