import { RowFlood } from "./row-flood";

const dates = [
  ["04 Apr", "Oslo", "The Boathouse"],
  ["07 Apr", "Hamburg", "Halle Vier"],
  ["11 Apr", "Lyon", "Le Hangar"],
  ["15 Apr", "Porto", "Casa Azul"],
];

/** Tour dates. The rows touch, because one level of colour passes from each to the next. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[440px]">
      <ul role="list" className="w-full bg-[#fbeed3] font-sans text-[#2a0f06]">
        {dates.map(([date, city, venue], i) => (
          <li key={city}>
            <RowFlood
              href="#row-flood"
              rowClassName={`flex h-[62px] items-center gap-3 border-current/20 px-4 @[400px]:gap-6 @[400px]:px-5 ${i ? "border-t" : ""}`}
              floodClassName="bg-[#c93810] text-[#fff4dc] [outline-offset:-5px] group-focus-visible/row:[outline:2px_solid_#fff4dc]"
              className="group/row select-none focus-visible:z-10 focus-visible:ring-[#2a0f06]"
            >
              <span className="w-[50px] shrink-0 text-[15px] @[400px]:w-[52px] @[400px]:text-[16px] font-medium tabular-nums">{date}</span>
              <span className="text-[23px] font-bold leading-none tracking-[-0.05em] @[400px]:text-[32px]">{city}</span>
              <span className="ml-auto hidden text-[16px] @[400px]:block">{venue}</span>
              <svg viewBox="0 0 24 24" aria-hidden className="ml-auto size-6 shrink-0 @[400px]:ml-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </RowFlood>
          </li>
        ))}
      </ul>
    </div>
  );
}
