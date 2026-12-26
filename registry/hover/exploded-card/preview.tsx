import { ExplodedCard } from "./exploded-card";

/**
 * One layer of the stack, drawn flat: the card turns it to the view. Its name runs along the
 * bottom edge, because that edge and the left one are all that shows once another is on top.
 */
function Layer({ name, ink, children }: { name: string; ink: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 120 120" className="size-full font-sans" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {children}
      <text x="12" y="110" fill={ink} stroke="none" className="text-[17px] font-bold tracking-[-0.02em]">
        {name}
      </text>
    </svg>
  );
}

const edge = (
  <Layer name="Edge" ink="#14160d">
    <circle cx="60" cy="50" r="34" />
    <path d="M26 50h68M60 16c-20 20-20 48 0 68M60 16c20 20 20 48 0 68M32 32c16 9 40 9 56 0M32 68c16-9 40-9 56 0" />
    <g fill="#ff4f2b" stroke="none">
      <circle cx="46" cy="38" r="5.5" />
      <circle cx="78" cy="50" r="5.5" />
      <circle cx="55" cy="66" r="5.5" />
    </g>
  </Layer>
);
/** Under the first, only the left side and the bottom are ever seen, so only those are drawn. */
const api = (
  <Layer name="API" ink="#fff">
    <path d="M13 14v8M13 34v18M13 64v6M13 82v4M23 14v18M23 44v6M23 62v20" strokeWidth="4" />
  </Layer>
);
const data = (
  <Layer name="Database" ink="#fff">
    <path d="M10 14h16v14H10zM10 34h16v14H10zM10 54h16v14H10zM10 74h16v14H10z" fill="#fff" fillOpacity="0.35" />
  </Layer>
);
const server = (
  <Layer name="Server" ink="#d3f94f">
    <path d="M11 14v72M18 14v72M25 14v72" strokeDasharray="14 10" strokeWidth="3" />
    <path d="M94 104h.01M106 104h.01" strokeWidth="8" />
  </Layer>
);

/** A hosting company's feature card. Lifting the stack apart answers "what do I get?" */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[440px]">
      <ExplodedCard
        className="w-full rounded-[8px] bg-[#d3f94f] px-6 pb-6 pt-5 font-sans text-[#14160d] @[400px]:py-8 @[400px]:pl-[218px] @[400px]:pr-3"
        size={128}
        thickness={11}
        lift={35}
        lineClassName="border-[#14160d]/45"
        layers={[
          { face: edge, className: "rounded-[12px] bg-white", edge: "#b9bfae" },
          { face: api, className: "rounded-[12px] bg-[#ff4f2b]", edge: "#b32c10" },
          { face: data, className: "rounded-[12px] bg-[#3a4bff]", edge: "#1e2bb8" },
          { face: server, className: "rounded-[12px] bg-[#24271a]", edge: "#0c0d08" },
        ]}
      >
        <div className="mt-4 flex flex-col @[400px]:absolute @[400px]:inset-y-0 @[400px]:left-0 @[400px]:mt-0 @[400px]:w-[226px] @[400px]:justify-center @[400px]:pl-6">
          <h3 className="text-[30px] font-bold leading-[0.95] tracking-[-0.055em] @[400px]:text-[37px]">
            One push,
            <br /> whole stack
          </h3>
          <p className="mt-3 text-[16px] leading-snug">Edge, API, database and servers, all hosted for you.</p>
          <a
            href="#exploded-card"
            className="mt-5 select-none self-start whitespace-nowrap rounded-[8px] bg-[#14160d] px-5 py-3.5 text-[16px] font-semibold leading-none text-white [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14160d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#d3f94f]"
          >
            Deploy free
          </a>
        </div>
      </ExplodedCard>
    </div>
  );
}
