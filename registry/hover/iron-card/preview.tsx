import { IronCard } from "./iron-card";

/** A feature that takes the trouble out of something. The iron makes the point. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[440px]">
      <IronCard
        text="Payday, without the creases."
        textClassName="text-[33px] leading-[1.06] font-bold tracking-[-0.04em] @[330px]:text-[49px]"
        className={[
          "h-[214px] rounded-[3px] bg-[#b7d3a2] px-6 pt-7 text-[#14321f] @[330px]:h-[248px] @[330px]:px-8 @[330px]:pt-9",
          // The weave, and the stitches along the hem.
          "bg-[repeating-linear-gradient(0deg,rgb(20_50_31/0.055)_0_1px,transparent_1px_3px),repeating-linear-gradient(90deg,rgb(255_255_255/0.13)_0_1px,transparent_1px_3px)]",
          "before:pointer-events-none before:absolute before:inset-[9px] before:border-[1.5px] before:border-dashed before:border-[#fffaf0]/80 before:content-['']",
        ].join(" ")}
      >
        <a
          href="#iron-card"
          className="absolute bottom-0 left-6 rounded-t-[3px] bg-[#fffaf0] px-3.5 pt-2.5 pb-3 text-[15px] font-semibold tracking-[-0.01em] [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-2 focus-visible:-outline-offset-6 focus-visible:outline-[#14321f] @[330px]:left-8"
        >
          Run payroll
        </a>
      </IronCard>
    </div>
  );
}
