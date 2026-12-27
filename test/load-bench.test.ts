import { beforeEach, describe, expect, it, vi } from 'vitest';
import { benchLoader } from '../src/scripts/load-bench';

const fakeBench = () => ({ run: vi.fn(), leanTo: vi.fn(), startTour: vi.fn(), dispose: vi.fn() });

describe('benchLoader', () => {
  let bench: ReturnType<typeof fakeBench>;
  const load = vi.fn(() => Promise.resolve(bench));
  const setState = vi.fn<(state: 'live' | 'off') => void>();
  let loader: ReturnType<typeof benchLoader>;

  beforeEach(() => {
    vi.clearAllMocks();
    bench = fakeBench();
    loader = benchLoader(load, setState);
  });

  it('keeps a press made while loading, the last one only, and runs it once', async () => {
    loader.press('led');
    loader.press('dice');

    await loader.start();

    expect(bench.run.mock.calls).toEqual([['dice', 'late-press']]);
    expect(bench.leanTo.mock.calls).toEqual([['dice']]);
    expect(setState.mock.calls).toEqual([['live']]);
  });

  it('runs a press at once when the bench is there', async () => {
    await loader.start();

    loader.press('radio');

    expect(bench.run.mock.calls).toEqual([['radio', 'press']]);
    expect(bench.leanTo.mock.calls).toEqual([['radio']]);
  });

  it('loads one bench when idle time and a press both start it', async () => {
    await Promise.all([loader.start(), loader.start()]);

    expect(load).toHaveBeenCalledOnce();
  });

  it('goes off when loading fails, and a later press does nothing', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failing = vi.fn(() => Promise.reject(new Error('no WebGL')));
    const failed = benchLoader(failing, setState);

    await failed.start();
    failed.press('led');
    await failed.start();

    expect(failing).toHaveBeenCalledOnce();
    expect(setState.mock.calls).toEqual([['off']]);
    expect(error).toHaveBeenCalledOnce();
  });

  it('goes off and disposes the bench when the context is lost', async () => {
    await loader.start();

    loader.lost();

    expect(setState).toHaveBeenLastCalledWith('off');
    expect(bench.dispose).toHaveBeenCalledOnce();
  });

  it('disposes a bench that arrives after the context was lost', async () => {
    const started = loader.start();

    loader.lost();
    await started;

    expect(bench.dispose).toHaveBeenCalledOnce();
    expect(setState.mock.calls).toEqual([['off']]);
  });

  it('builds a new bench on reload, after disposing the old one', async () => {
    await loader.start();
    const old = bench;
    bench = fakeBench();

    await loader.reload();
    loader.press('led');

    expect(old.dispose).toHaveBeenCalledOnce();
    expect(bench.run.mock.calls).toEqual([['led', 'press']]);
  });

  it('does not run an old press again on reload', async () => {
    loader.press('dice');
    await loader.start();
    bench = fakeBench();

    await loader.reload();

    expect(bench.run).not.toHaveBeenCalled();
  });

  it('loads nothing on reload before the first start, or once off', async () => {
    await loader.reload();
    loader.lost();
    await loader.reload();

    expect(load).not.toHaveBeenCalled();
  });
});
