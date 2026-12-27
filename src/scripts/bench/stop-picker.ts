import type { PartId } from '../../lib/bench-parts';

/** How long a stop has to stay the latest one entered before its part runs. */
const DWELL_MS = 300;

/**
 * Picks the one stop to run when the page scrolls past several: `run` is called for the last part passed to `enter`,
 * once no other has followed for a moment. `leave` cancels it if that stop is left first; `cancel` drops any waiting
 * part.
 */
export function createStopPicker(run: (part: PartId) => void) {
  let waiting: ReturnType<typeof setTimeout> | undefined;
  let latest: PartId | undefined;
  const cancel = () => {
    clearTimeout(waiting);
    latest = undefined;
  };
  return {
    enter(part: PartId) {
      cancel();
      latest = part;
      waiting = setTimeout(() => run(part), DWELL_MS);
    },
    leave(part: PartId) {
      if (part === latest) cancel();
    },
    cancel,
  };
}
