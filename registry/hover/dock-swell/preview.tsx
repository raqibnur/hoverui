import { DockSwell } from "./dock-swell";

/** Invented marks, drawn here so nothing has to load. Swap in your own. */
const marks: [string, string, React.ReactNode][] = [
  ["Halden", "bg-[#ef4f34] text-white", <path key="a" d="M4 20V4h5v6h6V4h5v16h-5v-6H9v6Z" />],
  ["Orbital", "bg-[#ffc531] text-[#3b2600]", <path key="b" fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" />],
  ["Lumen", "bg-[#16925f] text-white", <path key="c" d="M10 2h4v6l4.2-4.2 2.8 2.8L16.8 11H22v4h-6v7h-4v-7H2v-4h5.2L3 6.6l2.8-2.8L10 8Z" />],
  ["Quarter", "bg-[#2f55e8] text-white", <path key="d" d="M3 3h8v8H3Zm10 10h8v8h-8ZM13 3a8 8 0 0 1 8 8h-8ZM3 13h8v8a8 8 0 0 1-8-8Z" />],
  ["Drip", "bg-[#ffa3c7] text-[#5a1236]", <path key="e" d="M12 1.5c4.4 5.2 7.5 9 7.5 13a7.5 7.5 0 0 1-15 0c0-4 3.1-7.8 7.5-13Z" />],
];

export default function Preview() {
  return (
    <DockSwell as="ul" className="flex items-center gap-1.5 sm:gap-2.5">
      {marks.map(([name, colours, mark]) => (
        <li key={name}>
          <a
            href="#dock-swell"
            aria-label={name}
            className={[
              "grid size-11 place-items-center rounded-[14px] min-[360px]:size-[52px] lg:size-16 lg:rounded-[20px]",
              colours,
              "shadow-[inset_0_2px_2px_rgb(255_255_255/0.4),inset_0_-4px_7px_rgb(0_0_0/0.16)]",
              "[transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5474e8]",
            ].join(" ")}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-6 lg:size-8" aria-hidden>
              {mark}
            </svg>
          </a>
        </li>
      ))}
    </DockSwell>
  );
}
