"use client";

import { TearTicket } from "./tear-ticket";

/** A cloakroom ticket: the one ticket whose whole purpose is to be torn in two. */
export default function Preview() {
  return (
    <TearTicket
      as="a"
      href="#tear-ticket"
      className="w-full max-w-[340px] rounded-xl text-[var(--ink)] focus-visible:ring-[var(--charge)]"
      paperClassName="border-[var(--rule)] bg-[var(--surface)]"
      stubClassName="flex w-[100px] flex-col items-center justify-between py-5"
      stub={
        <>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
            Keep
          </span>
          <span className="font-display text-[34px] font-medium leading-none tracking-[-0.04em] tabular-nums">
            218
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
            Rail C
          </span>
        </>
      }
    >
      <span className="flex h-full flex-col p-5">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
          Cloakroom
        </span>
        <span className="mt-3 font-display text-[26px] font-medium leading-[1.02] tracking-[-0.035em]">
          One coat,
          <br />
          one umbrella
        </span>
        <span className="mt-8 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
          <span>Until 23:30</span>
          <span className="tabular-nums text-[var(--ink)]">No. 218</span>
        </span>
      </span>
    </TearTicket>
  );
}
