import { DoorButton } from "./door-button";

export default function Preview() {
  return (
    <DoorButton
      behind="Come on in"
      doorClassName="bg-[linear-gradient(#93304c,#6b1d33)] text-[#fff1df]"
      behindClassName="bg-[linear-gradient(#ffc65a,#f5a524)] text-[#3d1500]"
      type="button"
      className={[
        "h-16 cursor-pointer select-none whitespace-nowrap rounded-full px-10 text-lg font-semibold focus-visible:ring-[3px] focus-visible:ring-[#b8475f]",
        "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:content-[''] after:shadow-[inset_0_2px_3px_rgb(255_255_255/0.4),inset_0_-4px_8px_rgb(50_0_15/0.28)]",
      ].join(" ")}
    >
      Book a table
    </DoorButton>
  );
}
