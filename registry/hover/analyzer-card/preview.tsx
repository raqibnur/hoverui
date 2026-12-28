"use client";

import * as React from "react";
import { AnalyzerCard } from "./analyzer-card";

/** Use a photo here, with an empty `data-read` box over each part of it. */
function Drink() {
  return (
    <svg viewBox="0 0 298 176" preserveAspectRatio="xMidYMid slice" aria-hidden className="block size-full">
      <defs>
        <linearGradient id="drink-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbdcd3" />
          <stop offset="1" stopColor="#f0b5ae" />
        </linearGradient>
        <linearGradient id="drink-shadow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8f2c3d" stopOpacity="0.6" />
          <stop offset="1" stopColor="#8f2c3d" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="drink-matcha" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7d9c35" />
          <stop offset="0.3" stopColor="#a9c65a" />
          <stop offset="1" stopColor="#5d7d22" />
        </linearGradient>
        <linearGradient id="drink-milk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f1dfcd" />
          <stop offset="0.3" stopColor="#fffaf2" />
          <stop offset="1" stopColor="#e3cbb6" />
        </linearGradient>
        <linearGradient id="drink-berry" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c5203f" />
          <stop offset="0.3" stopColor="#f0506a" />
          <stop offset="1" stopColor="#99122e" />
        </linearGradient>
        <linearGradient id="drink-ice" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#d5e6b4" stopOpacity="0.75" />
        </linearGradient>
        <clipPath id="drink-inside">
          <path d="M104 40h90l-7 108c-.6 6-4 9-10 9h-56c-6 0-9.4-3-10-9Z" />
        </clipPath>
      </defs>
      <path d="M0 0h298v176H0Z" fill="url(#drink-wall)" />
      <path d="M126 168 188 160 298 122V166L214 176H140Z" fill="url(#drink-shadow)" />
      <path d="M196 158 262 137 274 146 206 165Z" fill="#ffd9c4" opacity="0.4" />
      {/* The glass, its thick foot, and what is in it. */}
      <path d="M99 32h100l-8 126c-.7 8-5 12-13 12h-58c-8 0-12.3-4-13-12Z" fill="#fff" opacity="0.42" />
      <g clipPath="url(#drink-inside)">
        <path d="M100 48h98v60h-98Z" fill="url(#drink-matcha)" />
        <path d="M100 91c8-5 12 4 20 1s10-10 18-6 6 12 15 9 9-12 19-9 12 8 26 2v60h-98Z" fill="url(#drink-milk)" />
        <path d="M118 88c1 10 1 19 5 25 4-7 2-16 4-25Zm34 4c0 8 1 13 4 18 3-6 3-12 4-19Zm24-6c1 9 1 15 4 20 3-7 2-13 3-20Z" fill="#a9c65a" opacity="0.7" />
        <path d="M100 126c10-5 17 3 27 0s14-6 24-2 16 4 24 0 12-2 23 0v40h-98Z" fill="url(#drink-berry)" />
        <path d="M112 139c6-5 15-2 15 5s-9 9-14 5-4-7-1-10Zm36 4c5-5 14-3 14 4s-9 8-13 4-4-5-1-8Zm24-8c4-3 11-1 10 4s-8 6-11 3-2-5 1-7Z" fill="#8f0f2a" opacity="0.5" />
      </g>
      <ellipse cx="149" cy="48" rx="44.5" ry="8.5" fill="#b9d36c" />
      <ellipse cx="149" cy="48" rx="44.5" ry="8.5" fill="none" stroke="#e3f0b0" strokeWidth="1.5" />
      <path d="M112 44 134 37 145 50 141 69 119 73 109 60Z" fill="url(#drink-ice)" />
      <path d="M112 44 119 57 145 50M119 57V73" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M157 39 179 42 188 55 181 73 160 70 151 55Z" fill="url(#drink-ice)" />
      <path d="M157 39 165 53 188 55M165 53 160 70" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Basil. */}
      <path d="M150 42C138 40 130 30 131 17c13 1 21 10 19 25Z" fill="#3f8f45" />
      <path d="M150 42C148 28 155 17 170 14c3 14-5 26-20 28Z" fill="#58ad54" />
      <path d="M150 42C144 34 139 27 133 19M150 42C155 33 161 24 168 16" fill="none" stroke="#256b30" strokeWidth="1.3" strokeLinecap="round" />
      {/* The rim and the light on the glass. */}
      <ellipse cx="149" cy="32" rx="50" ry="9.5" fill="none" stroke="#fff" strokeWidth="2" opacity="0.85" />
      <path d="M109 50 115 146" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
      <path d="M120 58 124 130" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
      <path d="M190 48 184 150" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <path d="M113 163c10 3 62 3 72 0" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
      <g fill="none">
        <rect data-read="Matcha" data-tone="#a9c65a" x="102" y="68" width="94" height="25" />
        <rect data-read="Ice" data-sure="0.98" data-tone="#bfe3f2" x="110" y="38" width="78" height="32" />
        <rect data-read="Oat milk" data-sure="0.97" data-tone="#fff1df" x="104" y="96" width="90" height="28" />
        <rect data-read="Strawberry" data-sure="0.99" data-tone="#f0506a" x="106" y="127" width="86" height="32" />
        <rect data-read="Basil" data-sure="0.93" data-tone="#58ad54" x="130" y="13" width="41" height="24" />
      </g>
    </svg>
  );
}

const inside = ["Matcha", "Oat milk", "Strawberry", "Basil"];

/** One drink on a café's menu. Point at the glass and it tells you what is in there. */
export default function Preview() {
  const [reading, setReading] = React.useState<string | null>(null);
  return (
    <div className="@container w-full max-w-[312px]">
      <AnalyzerCard
        onRead={setReading}
        className="rounded-[30px] bg-[#fffaf4] p-[7px] pb-4 font-sans text-[#33121a]"
      >
        <div className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(transparent_60%,#a81c3b_60%)] pb-6">
          <div className="h-[176px] overflow-hidden rounded-b-[20px]">
            <Drink />
          </div>
          <p className="absolute inset-x-0 bottom-0 text-center text-[12px] leading-6 text-white">Free delivery before noon</p>
          {/* The corner cut out for the price, and the two curves that lead into it. */}
          <p
            data-read="Price"
            data-tone="#ffc531"
            className={[
              "absolute -top-px -right-px rounded-bl-[18px] bg-[#fffaf4] pt-1.5 pr-3 pb-2 pl-3.5 text-[21px] leading-none font-medium tracking-[-0.04em]",
              "before:absolute before:top-0 before:right-full before:size-4 before:bg-[radial-gradient(circle_at_0_100%,transparent_15.5px,#fffaf4_16px)] before:content-['']",
              "after:absolute after:top-full after:right-0 after:size-4 after:bg-[radial-gradient(circle_at_0_100%,transparent_15.5px,#fffaf4_16px)] after:content-['']",
            ].join(" ")}
          >
            $6.50
          </p>
        </div>
        <div className="mt-1.5 flex items-center justify-between px-2.5 whitespace-nowrap @[290px]:px-3">
          <h3 className="text-[min(21px,7.4cqw)] font-medium tracking-[-0.04em]">Berry matcha</h3>
          <a
            href="#analyzer-card"
            className="-mr-2 flex h-11 items-center gap-1 px-2 [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] text-[min(15px,5.8cqw)] tracking-[-0.02em] underline decoration-[#33121a]/40 underline-offset-4 focus-visible:rounded-md focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#a81c3b]"
          >
            Order now
            <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 18 18 6M8.5 6H18v9.5" />
            </svg>
          </a>
        </div>
        <ul className="flex flex-wrap gap-[3px] px-2.5 @[290px]:gap-[5px] @[290px]:px-3 text-[12px] leading-none">
          {inside.map((name) => (
            <li
              key={name}
              className={`rounded-[7px] px-[5px] py-1.5 @[290px]:px-[7px] [transition:background-color_160ms_ease,color_160ms_ease] ${reading === name ? "bg-[#a81c3b] text-white" : "bg-[#f7ddd6]"}`}
            >
              {name}
            </li>
          ))}
        </ul>
      </AnalyzerCard>
    </div>
  );
}
