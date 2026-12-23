import { DoorButton } from "./door-button";

/** What is behind the doors is the reason to go in, not the same words again. */
export default function Preview() {
  return (
    <DoorButton
      behind="Two left tonight"
      doorClassName="bg-[var(--ink)] text-[var(--paper)]"
      behindClassName="bg-[var(--brand)] text-[var(--on-brand)]"
      className="rounded-full px-6 py-3.5 text-sm font-medium focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
    >
      Reserve a table
    </DoorButton>
  );
}
