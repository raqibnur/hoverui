import { TearTicket } from "./tear-ticket";

/** Bar and gap widths, one after the other. */
const bars = [3, 2, 1, 2, 4, 2, 2, 3, 1, 1, 3, 2, 1, 3, 4, 1, 2, 2, 1, 2, 3, 1, 4, 2, 2];

export default function Preview() {
  return (
    <TearTicket
      as="a"
      href="#tear-ticket"
      className="h-[164px] w-[94%] max-w-[380px] sm:h-[180px] sm:w-full select-none rounded-[10px] font-sans text-[#232a73] focus-visible:ring-[#8a6d00]"
      paperClassName="overflow-hidden border-transparent bg-[#ffd21f]"
      stubClassName="w-[74px] min-[360px]:w-[84px] sm:w-[112px]"
      stub={
        <span className="flex h-full flex-col">
          <span className="bg-[#232a73] px-3 py-2 text-[14px] font-medium leading-5 text-[#ffd21f] sm:px-4">Seat</span>
          <span className="flex flex-1 flex-col justify-between p-3 sm:p-4">
            <span className="text-[30px] font-semibold leading-none sm:text-[36px] tracking-[-0.05em]">3A</span>
            <svg viewBox="0 0 54 30" preserveAspectRatio="none" aria-hidden className="h-[34px] w-full sm:h-[42px]" fill="currentColor">
              {bars.map((width, i) =>
                i % 2 ? null : (
                  <rect key={i} x={bars.slice(0, i).reduce((sum, n) => sum + n, 0)} width={width} height="30" />
                ),
              )}
            </svg>
          </span>
        </span>
      }
    >
      <span className="flex h-full flex-col">
        <span className="bg-[#232a73] px-3 py-2 text-[14px] font-medium leading-5 text-[#ffd21f] min-[360px]:px-4 sm:px-5">Boarding pass</span>
        <span className="flex flex-1 flex-col justify-between p-3 min-[360px]:p-4 sm:px-5">
          <span className="flex items-center gap-1.5 text-[24px] min-[360px]:text-[34px] font-semibold leading-none tracking-[-0.05em] sm:gap-3 sm:text-[46px]">
            OSL
            <span className="sr-only"> to </span>
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0 sm:size-7" fill="currentColor">
              <path d="M22 12c0-1-.9-1.7-2-1.7h-5.2L9.3 2H7.200l2.7 8.3H5.2L3.500 8H2l1 4-1 4h1.500l1.7-2.300h4.7L7.200 22h2.100l5.500-8.3H20c1.100 0 2-.7 2-1.7Z" />
            </svg>
            LIS
          </span>
          <span className="flex justify-between whitespace-nowrap text-[14px] font-medium leading-none sm:text-[17px]">
            <span>Gate 12</span>
            <span className="tabular-nums">09:40</span>
          </span>
        </span>
      </span>
    </TearTicket>
  );
}
