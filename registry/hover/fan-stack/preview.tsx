import { FanStack } from "./fan-stack";

/** The first is on top. Any 3:4 pictures will do. */
const prints = ["tulip", "lemons", "swimmer", "hills"];

/**
 * A collection in a print shop: a paper sleeve with the prints standing in it. The stack is the
 * link, and it reaches over the whole sleeve. Sized in `cqw`, so it all scales together.
 */
export default function Preview() {
  return (
    <div className="relative aspect-[380/300] w-full max-w-[380px] [container-type:inline-size] font-sans text-[#4a1712]">
      {/* The back of the sleeve, seen through the thumb notch. */}
      <span className="absolute inset-x-[1.5%] top-[50%] bottom-[2%] rounded-[3.7cqw] bg-[#cf7f6d]" />
      <FanStack
        as="a"
        href="#fan-stack"
        aria-label="Shop spring prints"
        angle={9}
        spread={33}
        cardClassName="rounded-[1cqw] border-[1.4cqw] border-white bg-white shadow-[0_2px_8px_rgb(74_23_18/0.18)] ring-[#e0533c]"
        className="left-[29.5cqw] h-[54.6cqw] w-[41cqw] top-[3.5cqw] before:absolute before:-left-[29.5cqw] before:-top-[3.5cqw] before:-z-10 before:h-[78.9cqw] before:w-[100cqw] before:content-['']"
      >
        {prints.map((print) => (
          // The link has a name already, so the pictures need none.
          <img key={print} src={`/previews/fan-stack/${print}.webp`} alt="" width={480} height={640} loading="lazy" draggable={false} />
        ))}
      </FanStack>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[43%]">
        <svg viewBox="0 0 380 129" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <path d="M14 0H146C164 0 160 24 190 24S216 0 234 0H366A14 14 0 0 1 380 14V115A14 14 0 0 1 366 129H14A14 14 0 0 1 0 115V14A14 14 0 0 1 14 0Z" fill="#f6b9aa" />
        </svg>
        <div className="absolute inset-x-[6%] bottom-[16%] flex items-end justify-between">
          <div>
            <h3 className="text-[max(20px,8.2cqw)] leading-none font-semibold tracking-[-0.045em]">Spring prints</h3>
            <p className="mt-[2.2cqw] text-[max(13px,4.1cqw)] leading-none">12 posters, from $30</p>
          </div>
          <svg viewBox="0 0 48 48" className="size-[max(36px,12.6cqw)]" fill="none" aria-hidden>
            <circle cx="24" cy="24" r="24" fill="#4a1712" />
            <path d="M16 24h16m-7-7 7 7-7 7" stroke="#fbd9cf" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
