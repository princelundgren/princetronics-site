import type { PartId } from '../lib/bench-parts';
import type { Bench, Trigger } from './bench';

/**
 * Loads the 3D bench once, on the first of `start` or `press`. The last press made while it loads runs when it arrives,
 * as a `late-press`. `reload` disposes the bench and loads a new one, and does nothing before the first load. A failed
 * load or `lost` turns the bench off for good: `setState('off')` is called and later calls do nothing.
 */
export function benchLoader(load: () => Promise<Bench>, setState: (state: 'live' | 'off') => void) {
  let loading: Promise<void> | undefined;
  let bench: Bench | undefined;
  let pending: PartId | undefined;
  let isOff = false;

  const turnOff = () => {
    isOff = true;
    bench?.dispose();
    bench = undefined;
    setState('off');
  };
  const run = (on: Bench, part: PartId, trigger: Trigger) => {
    on.run(part, trigger);
    on.leanTo(part);
  };
  const boot = () =>
    load().then(
      (loaded) => {
        if (isOff) return loaded.dispose();
        bench = loaded;
        setState('live');
        if (pending) run(loaded, pending, 'late-press');
        pending = undefined;
      },
      (error: unknown) => {
        console.error('The 3D workbench could not start:', error);
        turnOff();
      },
    );
  const start = () => (loading ??= boot());

  return {
    start,
    press(part: PartId) {
      if (isOff) return;
      if (bench) return run(bench, part, 'press');
      pending = part;
      void start();
    },
    reload() {
      // Chained, so that two quick calls never leave two benches.
      loading &&= loading.then(() => {
        if (isOff) return;
        bench?.dispose();
        bench = undefined;
        return boot();
      });
      return loading ?? Promise.resolve();
    },
    lost: turnOff,
  };
}
