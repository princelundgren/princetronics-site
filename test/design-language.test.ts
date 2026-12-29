import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/lib/contrast';
import { princetronicsTheme } from '../src/themes/princetronics/princetronicsTheme';

type Scheme = 'light' | 'dark';

function lightDarkColour(value: string, scheme: Scheme): string {
  const pair = /^light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)$/i.exec(value);
  if (!pair) throw new Error(`not a light and dark hex pair: ${value}`);
  return pair[scheme === 'light' ? 1 : 2]!;
}

function tokenColour(token: string, scheme: Scheme): string {
  return lightDarkColour(String((princetronicsTheme.tokens as Record<string, unknown>)[token]), scheme);
}

const textTokens = ['--color-text-primary', '--color-text-secondary', '--color-text-accent'];
const surfaceTokens = [
  '--color-background-surface',
  '--color-background-body',
  '--color-background-card',
  '--color-background-muted',
];

describe('design language contrast', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const text of textTokens) {
      for (const surface of surfaceTokens) {
        it(`${text} reads on ${surface} in ${scheme} mode`, () => {
          expect(contrastRatio(tokenColour(text, scheme), tokenColour(surface, scheme))).toBeGreaterThanOrEqual(4.5);
        });
      }
    }

    it(`button text reads on the accent in ${scheme} mode`, () => {
      const ratio = contrastRatio(tokenColour('--color-on-accent', scheme), tokenColour('--color-accent', scheme));
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('text and the keyboard focus ring show on the header and the footer', () => {
    const { 'top-nav': topNav, section } = princetronicsTheme.components as Record<
      string,
      Record<string, Record<string, string>>
    >;
    for (const bar of [topNav!.base!, section!['variant:charcoal']!]) {
      for (const scheme of ['light', 'dark'] as const) {
        const background = lightDarkColour(bar.backgroundColor!, scheme);
        for (const text of textTokens) {
          expect(contrastRatio(bar[text]!, background)).toBeGreaterThanOrEqual(4.5);
        }
        expect(contrastRatio(bar['--focus-outline-color']!, background)).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
