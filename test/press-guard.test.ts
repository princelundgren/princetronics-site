import { describe, expect, it } from 'vitest';
import { createPressGuard } from '../src/scripts/bench/press-guard';

describe('createPressGuard', () => {
  let seconds = 0;
  const claim = createPressGuard(() => seconds);

  it('refuses an effect that still runs, and grants it again when it has ended', () => {
    seconds = 10;
    const first = claim('rings', 1.5);
    seconds = 11.4;
    const during = claim('rings', 1.5);
    seconds = 11.5;
    const after = claim('rings', 1.5);

    expect([first, during, after]).toEqual([true, false, true]);
  });

  it('does not let a refused claim make the effect run longer', () => {
    seconds = 20;
    claim('blink', 1);
    seconds = 20.9;
    claim('blink', 1);
    seconds = 21;

    expect(claim('blink', 1)).toBe(true);
  });

  it('keeps each effect apart', () => {
    seconds = 30;
    claim('row', 2);

    expect(claim('radio', 2)).toBe(true);
  });
});
