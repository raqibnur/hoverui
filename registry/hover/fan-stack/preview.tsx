"use client";

import { FanStack } from "./fan-stack";

/** Drawn here so nothing has to load. Yours would be images. */
const posters = [
  { paper: "#e9e2d0", ink: "#c8452d", shape: <circle cx="75" cy="82" r="46" /> },
  { paper: "#27485a", ink: "#efc65b", shape: <path d="M20 146 75 34l55 112Z" /> },
  { paper: "#d99a8b", ink: "#3b2330", shape: <path d="M26 40h42v42H26Zm56 0h42v42H82ZM26 96h42v42H26Zm56 0h42v42H82Z" /> },
  { paper: "#4f6b4a", ink: "#e9e2d0", shape: <path d="M22 60a26 26 0 0 1 53 0 26 26 0 0 0 53 0v80H22Z" /> },
];

/** A collection in a shop. The stack is the link, and it reaches over the whole card. */
export default function Preview() {
  return (
    <div className="relative flex w-full max-w-[310px] [container-type:inline-size] flex-col items-center rounded-b-[14px] rounded-t-[155px] bg-[#c9e0cd] pb-5 pt-[34px] font-sans text-[#17342a]">
      <FanStack
        as="a"
        href="#fan-stack"
        aria-label="Shop spring prints"
        angle={9}
        spread={20}
        cardClassName="rounded-[4px] ring-[#17342a]"
        className="h-[164px] w-[123px] before:absolute before:-bottom-[98px] before:-top-[34px] before:left-1/2 before:-z-10 before:w-[100cqw] before:-translate-x-1/2 before:rounded-b-[14px] before:rounded-t-[155px] before:content-['']"
      >
        {posters.map(({ paper, ink, shape }) => (
          <svg key={paper} viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="150" height="200" fill={paper} />
            <g fill={ink}>
              {shape}
              <path d="M20 168h56v5H20Zm0 11h34v5H20Z" />
            </g>
          </svg>
        ))}
      </FanStack>
      <h3 className="mt-7 text-[26px] font-semibold leading-none tracking-[-0.045em]">Spring prints</h3>
      <p className="mt-2 text-[16px] leading-none">12 posters, from $30</p>
    </div>
  );
}
