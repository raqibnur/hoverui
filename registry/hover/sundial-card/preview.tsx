import { Standing, SundialCard } from "./sundial-card";

/** One week, in thousands. The bars are drawn to scale. */
const week = [
  { day: "Mon", sold: 18 },
  { day: "Tue", sold: 24 },
  { day: "Wed", sold: 15 },
  { day: "Thu", sold: 31 },
  { day: "Fri", sold: 22 },
];
const best = Math.max(...week.map(({ sold }) => sold));

/** The height of the best day, and where every bar stands, in % of the card. */
const TALLEST = 43;
const GROUND = 66;

const pale = "bg-[repeating-linear-gradient(-52deg,#f6b48a_0_7px,#fde0cc_7px_14px)]";
const strong = "bg-[repeating-linear-gradient(-52deg,#f9531a_0_7px,#ff6a35_7px_14px)]";

/** A stat card for a shop's software. The bars say how the days compare, their reflections how much. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[452px] font-sans">
      <SundialCard
        as="a"
        href="#sundial-card"
        aria-label={`Sales this week: ${week.map(({ day, sold }) => `${day} $${sold}k`).join(", ")}`}
        className="aspect-[6/5] select-none rounded-[26px] bg-[#fffcf8] text-[#33170b] focus-visible:ring-[3px] focus-visible:ring-[#d4511e] @[340px]:aspect-[3/2]"
      >
        <span className="absolute top-[7%] left-[10%] text-[max(16px,4.6cqw)] leading-none font-semibold tracking-[-0.04em]">
          Sales this week
        </span>
        {week.map(({ day, sold }, i) => {
          const height = (sold / best) * TALLEST;
          const top = sold === best;
          return (
            <Standing
              key={day}
              className="absolute w-[13.5%]"
              style={{ left: `${10 + i * 16.6}%`, top: `${GROUND - height}%`, height: `${height}%` }}
              written={
                <span className="block text-[max(12px,3.3cqw)] leading-none font-medium tracking-[-0.03em] text-[#33170b]/70 tabular-nums">
                  ${sold}k
                </span>
              }
              // Faint, and almost gone by its far end.
              shadowClassName={`rounded-[3cqw] ${
                top
                  ? "bg-[linear-gradient(to_top,rgb(249_83_26/0.3),rgb(249_83_26/0.08))]"
                  : "bg-[linear-gradient(to_top,rgb(176_98_52/0.24),rgb(176_98_52/0.07))]"
              }`}
            >
              <span className="group/bar relative block size-full">
                <span className="absolute inset-x-0 bottom-full pb-1.5 text-center text-[max(12px,3.1cqw)] leading-none font-medium tracking-[-0.02em]">
                  {day}
                </span>
                <span className={`absolute inset-0 rounded-[3cqw] ${top ? strong : pale}`} />
                {top ? null : (
                  <span
                    className={`absolute inset-0 rounded-[3cqw] opacity-0 [transition:opacity_420ms_ease] pointer-fine:group-hover/bar:[transition:opacity_200ms_ease] pointer-fine:group-hover/bar:opacity-100 ${strong}`}
                  />
                )}
              </span>
            </Standing>
          );
        })}
      </SundialCard>
    </div>
  );
}
