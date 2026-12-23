"use client";

import { RowFlood } from "./row-flood";

/**
 * A conference timetable: rows that touch, because the effect is one level of colour passing
 * from row to row, and a gap between them would break it. The quieter text uses opacity
 * rather than a colour of its own, so it changes with the flood.
 */
const sessions = [
  { time: "09:30", title: "Drawing for print", room: "Hall A" },
  { time: "10:45", title: "Type on uneven paper", room: "Studio" },
  { time: "13:00", title: "Ink, slowly", room: "Hall B" },
  { time: "14:15", title: "Binding by hand", room: "Studio" },
];

export default function Preview() {
  return (
    <ul className="w-full max-w-[400px] border-t border-[var(--rule)] text-sm text-[var(--ink)]">
      {sessions.map(({ time, title, room }) => (
        <li key={time} className="border-b border-[var(--rule)]">
          <RowFlood
            href="#row-flood"
            rowClassName="px-3 py-3.5"
            floodClassName="bg-[var(--ink)] text-[var(--paper)]"
            className="focus-visible:z-10 focus-visible:ring-[var(--charge)]"
          >
            <span className="flex items-baseline gap-4">
              <span className="font-mono text-xs tabular-nums opacity-75">{time}</span>
              <span className="font-medium">{title}</span>
              <span className="ml-auto text-xs opacity-75">{room}</span>
            </span>
          </RowFlood>
        </li>
      ))}
    </ul>
  );
}
