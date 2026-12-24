/**
 * Plays an effect with nobody's hand on it, so a slider can show what it changes while the
 * real cursor is busy dragging it. It sends the pointer events a browser would, to the
 * element under a point near the top right of the preview, where a tilt is at its strongest.
 *
 * It stands in for whichever pointer the device has. Effects ignore a mouse where there is no
 * hover, so there it is a finger. It moves only effects that listen for events: a CSS `:hover`
 * cannot be faked, so an effect built on one needs a different answer before it gets sliders.
 */
export function demoPointer(preview: Element) {
  const pointerType = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ? "mouse"
    : "touch";
  let down = false;

  const send = (types: string[]) => {
    const box = preview.getBoundingClientRect();
    const clientX = box.left + box.width * 0.8;
    const clientY = box.top + box.height * 0.25;
    // Not elementFromPoint: the site header can be over the preview.
    const path = [preview];
    for (;;) {
      const child = [...path[0].children].reverse().find((el) => {
        const r = el.getBoundingClientRect();
        return clientX >= r.left && clientX < r.right && clientY >= r.top && clientY < r.bottom;
      });
      if (!child) break;
      path.unshift(child);
    }
    for (const type of types) {
      const init = { pointerType, pointerId: 1, isPrimary: true, clientX, clientY };
      // Enter and leave do not bubble, so each element on the way hears its own.
      if (type === "pointerenter" || type === "pointerleave") {
        for (const el of path) el.dispatchEvent(new PointerEvent(type, init));
      } else {
        path[0].dispatchEvent(new PointerEvent(type, { ...init, bubbles: true, cancelable: true }));
      }
    }
  };

  return {
    /** Again after every change: a new setting can restart the effect and lose its pointer. */
    play() {
      send(["pointerover", "pointerenter"]);
      if (pointerType === "touch" && !down) send(["pointerdown"]);
      down = true;
      send(["pointermove"]);
    },
    stop() {
      if (pointerType === "touch") send(["pointerup"]);
      down = false;
      send(["pointerout", "pointerleave"]);
    },
  };
}
