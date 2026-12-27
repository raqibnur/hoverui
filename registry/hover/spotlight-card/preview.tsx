import { SpotlightCard } from "./spotlight-card";

/** How tall each bar of the voice is, as a share of the tallest. */
const voice = [0.2, 0.32, 0.24, 0.5, 0.36, 0.72, 0.48, 1, 0.62, 0.86, 0.42, 0.95, 0.56, 0.74, 0.34, 0.52, 0.26, 0.34, 0.2];

/**
 * A voice agent, for the top of its own page. It smiles and starts to listen when your light
 * reaches it, and looks where the light is.
 *
 * All of that hangs on what the card already keeps for its light. `--hui-on` is 0 at rest and 1
 * while it is lit, and `--hui-x` and `--hui-y` are how far the light is from the middle.
 */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[316px]">
      <SpotlightCard
        glowColor="#9a45ff"
        size={340}
        // Its own ink only colours the card's faint grid. The words have theirs.
        className="rounded-[22px] bg-[#0b090f] font-sans text-white/40 shadow-[inset_0_0_0_1px_#ffffff1f] @[300px]:rounded-[24px]"
      >
        <div className="relative flex h-[256px] flex-col items-center p-3 text-white @[300px]:h-[288px] @[300px]:p-3.5">
          {/* The glow. It comes up from the floor, and higher while the card is lit. */}
          <span
            aria-hidden
            className={[
              "absolute inset-0 origin-bottom bg-[linear-gradient(90deg,#3511ea,#7a35e6_26%,#cf78dc_52%,#e8ab9c_76%,#f3d2a6)]",
              "[mask:radial-gradient(125%_104%_at_50%_112%,#000_28%,#000000a8_42%,#0000005c_58%,#00000029_78%,transparent)]",
              "motion-safe:[transform:scaleY(calc(0.86+0.14*var(--hui-on)))] motion-safe:[transition:transform_var(--hui-fade)_cubic-bezier(0.23,1,0.32,1)]",
            ].join(" ")}
          />
          {/* The highlight. */}
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-[300px] rounded-full bg-[radial-gradient(closest-side,#9a45ff94,#8436ff5c_38%,#6a2cf029_70%,#5a1ef000)] [opacity:var(--hui-on)] [transform:translate3d(calc(var(--hui-x)_-_50%),calc(var(--hui-y)_-_50%),0)_scale(var(--hui-scale))] [transition:transform_var(--hui-duration)_var(--hui-ease),opacity_var(--hui-fade)_ease] motion-reduce:[--hui-scale:1]"
          />

          <svg
            viewBox="0 0 96 88"
            aria-hidden
            fill="none"
            stroke="#fff"
            strokeLinecap="round"
            className="relative mt-auto w-[84px] overflow-visible [stroke-width:8px] [transform:translate(calc(var(--hui-x)*var(--hui-on)*0.1),calc(var(--hui-y)*var(--hui-on)*0.08))] [transition:transform_var(--hui-duration)_var(--hui-ease)] @[300px]:w-[100px] @[300px]:[stroke-width:9.5px]"
          >
            <path d="M34 14v20M62 14v20" vectorEffect="non-scaling-stroke" />
            <path
              d="M14 56c14 22 54 22 68 0"
              vectorEffect="non-scaling-stroke"
              className="[transform-origin:48px_56px] motion-safe:[transform:scale(calc(0.62+0.38*var(--hui-on)),calc(0.4+0.6*var(--hui-on)))] motion-safe:[transition:transform_calc(420ms-160ms*var(--hui-on))_cubic-bezier(0.34,1.4,0.64,1)]"
            />
          </svg>

          <p className="relative mt-4 mb-auto text-[17px] font-medium tracking-[-0.02em] @[300px]:mt-5 @[300px]:text-[20px]">
            Hi! How can I help?
          </p>

          <a
            href="#spotlight-card"
            aria-label="Talk to it"
            className={[
              "relative flex h-11 w-full shrink-0 select-none items-center justify-center gap-[4px] rounded-full @[300px]:h-[50px] @[300px]:gap-[5px]",
              "bg-[linear-gradient(#ffffffc4,#ffffff8f)] shadow-[0_0_28px_#ffe3ff73,inset_0_1px_0_#ffffffb3]",
              "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
              "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#2b1150]",
            ].join(" ")}
          >
            {voice.map((tall, i) => (
              <span
                key={i}
                aria-hidden
                className="block w-[3px] rounded-full bg-[#2b1150] motion-safe:[transform:scaleY(calc(0.45+0.55*var(--hui-on)))] motion-safe:[transition:transform_calc(420ms-160ms*var(--hui-on))_cubic-bezier(0.34,1.4,0.64,1)]"
                style={{ height: `${Math.max(4, tall * 30)}px`, transitionDelay: `${Math.abs(i - 9) * 14}ms` }}
              />
            ))}
          </a>
        </div>
      </SpotlightCard>
    </div>
  );
}
