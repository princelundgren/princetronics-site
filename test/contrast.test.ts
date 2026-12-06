import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/lib/contrast';

describe('contrastRatio', () => {
  it('follows the WCAG 2.x formula, for #rgb and #rrggbb', () => {
    expect(contrastRatio('#666', '#fff').toFixed(2)).toBe('5.74');
    expect(contrastRatio('#74b6d8', '#ffffff').toFixed(2)).toBe('2.23');
  });

  it('is the same either way round', () => {
    expect(contrastRatio('#fff', '#666')).toBe(contrastRatio('#666', '#fff'));
  });
});

describe('global stylesheet', () => {
  const css = readFileSync('src/styles/global.css', 'utf8');

  it('imports only Astryx core stylesheets with no custom :root overrides', () => {
    const lines = css
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    expect(lines).toEqual([
      "@import '@astryxdesign/core/reset.css';",
      "@import '@astryxdesign/core/astryx.css';",
    ]);
  });
});
