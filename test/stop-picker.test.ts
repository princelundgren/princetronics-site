import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createStopPicker } from '../src/scripts/bench/stop-picker';

describe('createStopPicker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs only the stop landed on when a jump passes several', () => {
    const run = vi.fn();
    const picker = createStopPicker(run);

    for (const part of ['led', 'dice', 'radio'] as const) {
      picker.enter(part);
      vi.advanceTimersByTime(100);
    }
    vi.runAllTimers();

    expect(run.mock.calls).toEqual([['radio']]);
  });

  it('runs each stop that stays in view', () => {
    const run = vi.fn();
    const picker = createStopPicker(run);

    picker.enter('led');
    vi.runAllTimers();
    picker.enter('dice');
    vi.runAllTimers();

    expect(run.mock.calls).toEqual([['led'], ['dice']]);
  });

  it('runs nothing after it is cancelled', () => {
    const run = vi.fn();
    const picker = createStopPicker(run);

    picker.enter('led');
    picker.cancel();
    vi.runAllTimers();

    expect(run).not.toHaveBeenCalled();
  });

  it('cancels the waiting stop when it is left before the dwell ends', () => {
    const run = vi.fn();
    const picker = createStopPicker(run);

    picker.enter('led');
    picker.leave('led');
    vi.runAllTimers();

    expect(run).not.toHaveBeenCalled();
  });

  it('keeps the waiting stop when a different stop is left', () => {
    const run = vi.fn();
    const picker = createStopPicker(run);

    picker.enter('led');
    picker.enter('dice');
    picker.leave('led');
    vi.runAllTimers();

    expect(run.mock.calls).toEqual([['dice']]);
  });
});
