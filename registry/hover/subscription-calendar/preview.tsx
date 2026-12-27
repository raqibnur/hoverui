import { SubscriptionCalendar } from "./subscription-calendar";

/**
 * Six services that people pay for. Their marks belong to them, so put in the ones that your own
 * customers use. Most can be found on simpleicons.org.
 */
const bills = [
  {
    date: 4,
    amount: 12,
    name: "Spotify",
    className: "bg-[#1ed760] text-black",
    icon: (
      <svg viewBox="2.3 3.6 18.4 18.4" fill="currentColor" className="block w-full">
        <path d="M17.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
      </svg>
    ),
  },
  {
    date: 6,
    amount: 18,
    name: "Netflix",
    className: "bg-black shadow-[inset_0_0_0_1px_#ffffff2e]",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="block w-full">
        <path fill="#b1060f" d="M5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z" />
        <path fill="#b1060f" d="M13.887 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95z" />
        <path fill="#e50914" d="M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24z" />
      </svg>
    ),
  },
  {
    date: 12,
    amount: 16,
    name: "Figma",
    className: "bg-[#1e1e1e] shadow-[inset_0_0_0_1px_#ffffff2e]",
    icon: (
      <svg viewBox="-9.5 0 57 57" fill="currentColor" className="block w-full">
        <path fill="#1abcfe" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0Z" />
        <path fill="#0acf83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0Z" />
        <path fill="#ff7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19Z" />
        <path fill="#f24e1e" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z" />
        <path fill="#a259ff" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z" />
      </svg>
    ),
  },
  {
    date: 18,
    amount: 3,
    name: "iCloud",
    className: "bg-white text-[#3693f3] shadow-[inset_0_0_0_1px_#17151c1f]",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="block w-full">
        <path d="M13.762 4.29a6.51 6.51 0 0 0-5.669 3.332 3.571 3.571 0 0 0-1.558-.36 3.571 3.571 0 0 0-3.516 3A4.918 4.918 0 0 0 0 14.796a4.918 4.918 0 0 0 4.92 4.914 4.93 4.93 0 0 0 .617-.045h14.42c2.305-.272 4.041-2.258 4.043-4.589v-.009a4.594 4.594 0 0 0-3.727-4.508 6.51 6.51 0 0 0-6.511-6.27z" />
      </svg>
    ),
  },
  {
    date: 22,
    amount: 14,
    name: "YouTube",
    className: "bg-white text-[#ff0000] shadow-[inset_0_0_0_1px_#17151c1f]",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="block w-full">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    date: 27,
    amount: 10,
    name: "Notion",
    className: "bg-white text-black shadow-[inset_0_0_0_1px_#17151c1f]",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="block w-full">
        <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z" />
      </svg>
    ),
  },
];

/** For a budgeting app, a bank, or anything that finds out where the money goes. */
export default function Preview() {
  return (
    <a
      href="#subscription-calendar"
      draggable={false}
      className={[
        "@container block w-full max-w-[348px] rounded-[44px]",
        "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
        // Without it, Safari picks the whole card up under a finger that goes slowly.
        "[-webkit-touch-callout:none]",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
      ].join(" ")}
    >
      <SubscriptionCalendar
        bills={bills}
        month="Nov"
        days={30}
        startsOn={5}
        summary="a month, on 6 subscriptions"
        figureClassName="text-[28px] leading-[0.9] font-semibold tracking-[-0.05em] @[330px]:text-[46px]"
        summaryClassName="mt-[3px] text-[10.5px] leading-tight tracking-[-0.02em] @[270px]:text-[12px] opacity-65 @[330px]:mt-1 @[330px]:text-[13.5px]"
        monthClassName="pb-1 text-[13px] font-semibold text-[#5b2ee5] @[330px]:text-[17px] dark:text-[#b49bff]"
        ruleClassName="border-[#2a1a66]/12 dark:border-white/12"
        blockClassName="bg-[linear-gradient(#37314a,#17131f)] text-[11px] font-semibold tracking-[-0.03em] @[270px]:text-[13px] text-white shadow-[inset_0_1px_0_#ffffff38] @[330px]:text-[15px] dark:bg-[linear-gradient(#ffffff,#d9d2f2)] dark:text-[#17131f] dark:shadow-none"
        className="rounded-[32px] bg-[linear-gradient(200deg,#ffffff_30%,#ddd3ff)] px-4 pt-4 pb-3 text-[12px] font-medium text-[#17131f] @[330px]:rounded-[44px] @[330px]:px-7 @[330px]:pt-5 @[330px]:pb-4 @[330px]:text-[15px] dark:bg-[linear-gradient(200deg,#1c1a22_30%,#33265f)] dark:text-white"
      />
    </a>
  );
}
