import { CipherCard } from "./cipher-card";

/** Security print: one line, drawn again and again with its phase moved a little each time. */
const turn = Math.PI * 2;
const line = (steps: number, at: (t: number) => [number, number]) =>
  "M" +
  Array.from({ length: steps + 1 }, (_, i) => at(i / steps).map((n) => n.toFixed(1)).join(" ")).join("L");

const waves = Array.from({ length: 34 }, (_, i) =>
  line(64, (t) => [
    t * 400,
    i * 9 - 6 + 9 * Math.sin(turn * (t * 2 + i / 34)) + 5 * Math.sin(turn * (t * 5 - i / 11)),
  ]),
).join("");

const rosette = Array.from({ length: 12 }, (_, i) =>
  line(200, (t) => {
    const r = 58 + 20 * Math.cos(turn * (t * 11 + i / 12)) + 11 * Math.cos(turn * (t * 22 - i / 12));
    return [358 + r * Math.cos(turn * t), 112 + r * Math.sin(turn * t)];
  }),
).join("");

/** A drawn portrait: how dark it is, from 0 to 9, row by row. Each row is printed as one line. */
const portrait = [
  "00000000000000000000000000000000000000000000",
  "00000000000000000000000000000000000000000000",
  "00000000000000000000000000000000000000000000",
  "00000000000000000000000000000000000000000000",
  "00000000000000000001233320000000000000000000",
  "00000000000000000479999999740000000000000000",
  "00000000000000038999999998898400000000000000",
  "00000000000000599998679997578960000000000010",
  "00000000000006999854679999755897000000000111",
  "00000000000059996467799999986589600000001111",
  "00000000000299865876899999999658940000001111",
  "00000000000799658679988999999966980000001111",
  "00000000003997586899654469999985795000011111",
  "00000000007985868996543238999997588000011111",
  "00000000029966779965431125999999579300111111",
  "00000000059858699654320013799999669600111111",
  "00000000089757796544210012489999868800111111",
  "00000000199578965432100001359999966921111111",
  "00000000399889754320000000137999975941111111",
  "00000000599998543100000000124999984851111111",
  "00000000699996321000000000012799995861111111",
  "00000000899983112331000013322499995771111111",
  "00000000999961269999500499997489986671111111",
  "00000001999940673113300241137869985581111111",
  "00000002999940100000000000001349985581111111",
  "00000003978930014651001114652238985592111111",
  "00000004967940189999202389999437986582111111",
  "00000004957940278996401478997536986482111111",
  "00000005858950004960001214961247986482111111",
  "00000005858830000100001220211347986482111111",
  "00000005848740000000000120012347986482111111",
  "00000005848760000000100210012345886482111111",
  "00000005848663000002745710012354886482111111",
  "00000005848676000000365200123474886481111111",
  "00000004848678100000000000123485886481111111",
  "00000003858679300430000014634685877471111111",
  "00000002958679300597423479634885877461111111",
  "00000001957669300147899874343984867541111111",
  "00000000866669300012344333322985867521111111",
  "00000000675759300112222333522975867411111111",
  "00000000386859300221111235633966878511111111",
  "00000000089889302433222356743977999311111111",
  "00000000038997102654334567853899997111111111",
  "00000000000330002576555678741379862111111111",
  "00000000000000000467777777731111111111111111",
  "00000000000000000245677766621111111111111111",
  "00000000000000000123445555621111111111111111",
  "00000000000000000122334455621111111111111111",
  "00000000000000000122333455620011111111111111",
  "00000000000000000122333455410001111111111111",
  "00000000000001000122233332300012111111111111",
  "00000000002466100022222222100057642111111111",
  "00000001366666300002222221000178888631111111",
  "00000046666666600001222220000478888886211111",
  "00002566666666630000222210000778888888841111",
  "00026666666666660000122200003778888888885111",
  "00256666666666662000022000007778888888888411",
  "00556666666666665000001000027778888888888821",
  "04556666666666667100000000067778888888888861",
  "05556666666666667400000000177778888888888882",
  "25556666666666667600000000577778888888888884",
  "35556666666666667730000001777778888888888886",
  "45556666666666667760000004777778888888888887",
  "55556666666666667772000007777778888888888888",
];

/** An engraver has no grey: a line gets thicker where the picture is darker. */
const engraved = portrait
  .map((row, y) => {
    const middle = (y + 0.5) * 2;
    const edge = (side: number) =>
      [...row].map((tone, x) => `${x * 2 + 1} ${(middle + side * (0.05 + Number(tone) * 0.085)).toFixed(2)}`);
    return `M${edge(-1).join("L")}L${edge(1).reverse().join("L")}Z`;
  })
  .join("");

/** The code takes the text colour around it, so it reads on a light page and on a dark one. */
export default function Preview() {
  return (
    <CipherCard
      as="a"
      href="#cipher-card"
      aria-label="Ines Duarte's passport: see how we store it"
      color="#0f9a83"
      className="@container aspect-[125/88] w-full max-w-[400px] select-none rounded-[10px] focus-visible:ring-4 focus-visible:ring-[#0b8270]"
    >
      <span className="relative flex flex-col overflow-hidden rounded-[10px] bg-[#c4e0d5] font-sans text-[#14211f]">
        <svg
          viewBox="0 0 400 282"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
          className="absolute inset-0 size-full"
        >
          <linearGradient id="passport-ink" x1="120" x2="400" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1f7f71" />
            <stop offset="1" stopColor="#d1401c" />
          </linearGradient>
          <g fill="none" stroke="url(#passport-ink)" strokeWidth="0.6">
            <path d={waves} opacity="0.5" />
            <path d={rosette} opacity="0.75" />
          </g>
        </svg>
        <span className="relative mt-3 flex gap-4 px-4 @[260px]:mt-4 @[360px]:mt-5 @[360px]:gap-5 @[360px]:px-5">
          <svg viewBox="0 0 88 128" aria-hidden className="w-[62px] shrink-0 @[260px]:w-[82px] @[360px]:w-[118px]">
            <path d={engraved} fill="currentColor" />
          </svg>
          <span className="text-xs leading-snug @[360px]:text-[13px]">
            <span className="block font-semibold">Halven passport</span>
            <span className="mt-2 block text-[25px] font-medium leading-none tracking-[-0.03em] @[360px]:mt-3 @[360px]:text-[36px]">
              Ines
              <br />
              Duarte
            </span>
            <span className="mt-3 hidden @[260px]:block @[360px]:mt-4">
              Born 12 April 1991
              <br />
              Valid to April 2034
            </span>
          </span>
        </span>
        <span className="relative mt-auto block bg-[#f4f6f1] px-4 py-2 font-mono text-xs leading-[1.35] @[360px]:px-5 @[360px]:py-3 @[360px]:text-[13.50px]">
          <span className="block w-[round(down,100%,1ch)] overflow-hidden whitespace-nowrap">{"P<HLVDUARTE<<INES".padEnd(44, "<")}</span>
          <span className="block w-[round(down,100%,1ch)] overflow-hidden whitespace-nowrap">{"HV26044187HLV9104128F3404117".padEnd(44, "<")}</span>
        </span>
      </span>
    </CipherCard>
  );
}
