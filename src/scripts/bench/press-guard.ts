/**
 * Keeps an effect from restarting while it runs, so that repeated presses can't flash it. The returned function claims
 * `effect` for `seconds` and answers whether it was free; a refused claim changes nothing. `now` is in seconds.
 */
export function createPressGuard(now: () => number) {
  const busyUntil = new Map<string, number>();
  return (effect: string, seconds: number): boolean => {
    if (now() < (busyUntil.get(effect) ?? 0)) return false;
    busyUntil.set(effect, now() + seconds);
    return true;
  };
}
