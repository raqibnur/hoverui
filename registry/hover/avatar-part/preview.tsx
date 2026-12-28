"use client";

import * as React from "react";
import { AvatarPart } from "./avatar-part";

type Person = {
  name: string;
  does: string;
  wall: string;
  /** Lit side and shaded side. */
  skin: [string, string];
  hair: string;
  shirt: string;
  /** Drawn behind the head, and over it. */
  behind?: React.ReactNode;
  over: React.ReactNode;
};

/** A studio's six people, drawn here so that nobody is real. */
const people: Person[] = [
  {
    name: "Ines",
    does: "Draws the letters",
    wall: "#ffc23d",
    skin: ["#c98a5e", "#a4653f"],
    hair: "#2b1712",
    shirt: "#d9401f",
    behind: <circle cx="32" cy="8" r="7.5" />,
    over: <path d="M15.5 32C13 17 21 9.5 32 9.5S51 17 48.5 32C47 23 41 18.5 32 18.5S17 23 15.5 32Z" />,
  },
  {
    name: "Tomas",
    does: "Builds the websites",
    wall: "#3fb9a5",
    skin: ["#ffdcc0", "#eab18b"],
    hair: "#c4501f",
    shirt: "#fff3da",
    over: (
      <>
        <path d="M16 30c-3-14 5-21 16-21 12 0 19 6 16.5 20-1-4-3-7-5-8.5-6 2-13 1-18-2.5-2 4-6 7-9.5 12Z" />
        <g fill="#fff" fillOpacity="0.3" stroke="#22303f" strokeWidth="1.8">
          <circle cx="25.5" cy="32.5" r="5" />
          <circle cx="38.5" cy="32.5" r="5" />
        </g>
        <path d="M30.5 32c1-.8 2-.8 3 0" fill="none" stroke="#22303f" strokeWidth="1.8" />
      </>
    ),
  },
  {
    name: "Amara",
    does: "Runs every project",
    wall: "#ff6f4d",
    skin: ["#8a5638", "#613721"],
    hair: "#1a0f0d",
    shirt: "#ffd15c",
    behind: (
      <>
        <circle cx="32" cy="23" r="20" />
        <circle cx="15" cy="30" r="9" />
        <circle cx="49" cy="30" r="9" />
      </>
    ),
    over: <path d="M17 29c1-9 7-13 15-13s14 4 15 13c-4-5-9-7-15-7s-11 2-15 7Z" />,
  },
  {
    name: "Jun",
    does: "Makes things move",
    wall: "#4b83ee",
    skin: ["#ffd9b0", "#e5ab7c"],
    hair: "#17151d",
    shirt: "#17295c",
    behind: <path d="M13.5 46V28C13.5 15 21 8 32 8s18.5 7 18.5 20v18Z" />,
    over: <path d="M15.5 34V25C15.5 14 22 9 32 9s16.5 5 16.5 16v9c-1.5-2-2-4-2-6.5-9 1.5-20 1.5-29 0 0 2.5-.5 4.5-2 6.5Z" />,
  },
  {
    name: "Noor",
    does: "Writes the words",
    wall: "#dcc4f7",
    skin: ["#dba57a", "#bb7f55"],
    hair: "#5b34a8",
    shirt: "#4a2791",
    behind: <path d="M10 64V29C10 14 19 6 32 6s22 8 22 23v35Z" />,
    over: <path fillRule="evenodd" d="M32 6c13 0 21 9 21 24S45 57 32 57 11 45 11 30 19 6 32 6Zm0 10c-9 0-14 6-14 16s5 18.5 14 18.5S46 42 46 32s-5-16-14-16Z" />,
  },
  {
    name: "Pavel",
    does: "Takes the photos",
    wall: "#8fce4c",
    skin: ["#ffe0c8", "#eab896"],
    hair: "#f4efe6",
    shirt: "#1f5a43",
    over: (
      <>
        <path d="M16 31c-3-13 4-21 16-21s19 8 16 21c-1.5-6-4-10-7-12H23c-3 2-5.5 6-7 12Z" />
        <path d="M16.5 35c1.5 3 4 4 7 3.5 5-3 12-3 17 0 3 .5 5.5-.5 7-3.5 0 13-6 20-15.5 20S16.5 48 16.5 35Zm10 7.5c2 3 9 3 11 0-3-1.5-8-1.5-11 0Z" fillRule="evenodd" />
      </>
    ),
  },
];

/** Put an `<img>` in place of this. */
function Face({ name, wall, skin, hair, shirt, behind, over }: Person) {
  const id = `avatar-part-${name}`;
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="block size-full">
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0.2" stopColor={skin[0]} />
          <stop offset="1" stopColor={skin[1]} />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill={wall} />
      <g fill={hair}>{behind}</g>
      <path d="M5 66c1-12 11-16.5 27-16.5S58 54 59 66Z" fill={shirt} />
      <path d="M25.5 42h13v8.5a6.5 6 0 0 1-13 0Z" fill={skin[1]} />
      <circle cx="16.5" cy="33.5" r="3.2" fill={skin[1]} />
      <circle cx="47.5" cy="33.5" r="3.2" fill={skin[1]} />
      <path d="M16.5 28c0-10 6-15 15.5-15s15.5 5 15.5 15c0 12-6 21-15.5 21S16.5 40 16.5 28Z" fill={`url(#${id})`} />
      <g fill={hair}>{over}</g>
      <g fill="#1c1310">
        <circle cx="25.8" cy="32.5" r="1.9" />
        <circle cx="38.2" cy="32.5" r="1.9" />
      </g>
      {name !== "Pavel" && (
        <path d="M27 40.5c2.5 3.4 7.5 3.4 10 0Z" fill="#fff" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
      )}
    </svg>
  );
}

const words = "[grid-area:1/1] flex flex-col items-center";
const shown = "opacity-100 [transition:opacity_180ms_ease_60ms]";
const hidden = "opacity-0 [transition:opacity_90ms_ease]";

/** The people you would work with, on a studio's page. Point at one to find out who it is. */
export default function Preview() {
  const [who, setWho] = React.useState<number | null>(null);
  return (
    <div className="@container flex w-full max-w-[440px] flex-col items-center gap-[clamp(22px,7cqw,30px)] font-sans">
      <AvatarPart aria-label="The studio" onChoose={setWho} className="flex justify-center">
        {people.map((person, i) => (
          <li key={person.name} className={i > 0 ? "-ml-4 @[290px]:-ml-[17px] @[400px]:-ml-6" : undefined}>
            <a
              href="#avatar-part"
              draggable={false}
              aria-label={`${person.name}. ${person.does}`}
              className="block size-11 overflow-hidden rounded-full ring-[3px] ring-white [-webkit-touch-callout:none] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-current @[260px]:size-[50px] @[290px]:size-[54px] @[400px]:size-[84px]"
            >
              <Face {...person} />
            </a>
          </li>
        ))}
      </AvatarPart>
      {/* One on top of the other, so nothing below moves. The links already say it aloud. */}
      <div aria-hidden className="grid text-center leading-[1.15] tracking-[-0.045em]">
        {[{ name: "Who does what?", does: "Six people, one small studio" }, ...people].map(({ name, does }, i) => (
          <p key={name} className={`${words} ${(who === null ? 0 : who + 1) === i ? shown : hidden}`}>
            <span className="text-[clamp(30px,10cqw,40px)] font-semibold">{name}</span>
            <span className="mt-1 text-[clamp(15px,4.6cqw,18px)] font-medium tracking-[-0.02em] opacity-75">{does}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
