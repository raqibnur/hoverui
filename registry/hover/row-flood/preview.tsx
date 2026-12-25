import { RowFlood } from "./row-flood";

/** The rows touch, because one level of colour passes from each to the next. */
const classes = [
  ["Life drawing", "10:00"],
  ["Bookbinding", "13:00"],
  ["Letterpress", "15:30"],
];

export default function Preview() {
  return (
    <ul role="list" className="w-full max-w-[360px] rounded-[28px] bg-white py-4 font-sans text-[#141a3a]">
      {classes.map(([name, time]) => (
        <li key={name}>
          <RowFlood
            href="#row-flood"
            rowClassName="px-5 py-4 sm:px-7"
            floodClassName="bg-[#2f55e8] text-white"
            className="select-none focus-visible:z-10 focus-visible:ring-[#5474e8]"
          >
            <span className="flex items-baseline justify-between gap-3 whitespace-nowrap">
              <span className="text-[20px] font-semibold sm:text-[22px] tracking-[-0.03em]">{name}</span>
              <span className="text-[17px] tabular-nums">{time}</span>
            </span>
          </RowFlood>
        </li>
      ))}
    </ul>
  );
}
