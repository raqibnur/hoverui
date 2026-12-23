"use client";

import { FanStack } from "./fan-stack";

/**
 * Four exhibition posters. Drawn rather than loaded so the tile fetches nothing, and flat
 * and distinct from one another so each is recognisable from the sliver that shows. Their
 * colour is literal because they stand in for a consumer's images (docs/DESIGN.md).
 */
const posters = [
  { paper: "#e9e2d0", ink: "#c8452d", shape: <circle cx="75" cy="82" r="46" /> },
  { paper: "#27485a", ink: "#efc65b", shape: <path d="M20 146 75 34l55 112Z" /> },
  { paper: "#d99a8b", ink: "#3b2330", shape: <path d="M26 40h42v42H26Zm56 0h42v42H82ZM26 96h42v42H26Zm56 0h42v42H82Z" /> },
  { paper: "#4f6b4a", ink: "#e9e2d0", shape: <path d="M22 60a26 26 0 0 1 53 0 26 26 0 0 0 53 0v80H22Z" /> },
];

export default function Preview() {
  return (
    <FanStack
      as="a"
      href="#fan-stack"
      aria-label="Four exhibition posters"
      cardClassName="rounded-md shadow-[0_10px_24px_-12px_rgb(0_0_0/0.5)] ring-[var(--charge)]"
      className="h-[180px] w-[135px] sm:h-[200px] sm:w-[150px]"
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
  );
}
