import { CipherCard } from "./cipher-card";

/** The code takes the text colour around it, so it reads on a light page and on a dark one. */
export default function Preview() {
  return (
    <CipherCard
      as="a"
      href="#cipher-card"
      aria-label="Ines Duarte, 5100 2200 3300 4400: how we protect your card number"
      color="#7c4dff"
      className="@container aspect-[1.586] w-full max-w-[400px] select-none rounded-[18px] focus-visible:ring-[#7c4dff]"
    >
      <span className="flex flex-col justify-between rounded-[18px] bg-[#4a1fd1] bg-[radial-gradient(circle_at_center,transparent_6px,#5a31dd_6.5px,#5a31dd_7.5px,transparent_8px)] bg-[length:22px_22px] p-5 font-sans text-white @[340px]:p-7">
        <svg viewBox="0 0 38 28" aria-hidden className="w-11 @[340px]:w-[54px]">
          <rect width="38" height="28" rx="5" fill="#f0c659" />
          <path d="M0 10h12v8H0M38 10H26v8h12M12 0v28M26 0v28" fill="none" stroke="#9a7320" strokeWidth="1.4" />
        </svg>
        <span>
          <span className="block text-[16px] leading-none @[340px]:text-[19px]">Ines Duarte</span>
          <span className="mt-3 block whitespace-nowrap font-mono text-[16px] font-semibold leading-none @[340px]:mt-3.5 @[340px]:text-[25px]">
            5100 2200 3300 4400
          </span>
        </span>
      </span>
    </CipherCard>
  );
}
