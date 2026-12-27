import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/lib/contrast';
import { palette, princetronicsTheme } from '../src/themes/princetronics/princetronicsTheme';
import { siteColoursCss } from '../src/themes/princetronics/siteColours';

type Scheme = 'light' | 'dark';

function lightDarkColour(value: string, scheme: Scheme): string {
  const pair = /^light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)$/i.exec(value);
  if (!pair) throw new Error(`not a light and dark hex pair: ${value}`);
  return pair[scheme === 'light' ? 1 : 2]!;
}

function tokenColour(token: string, scheme: Scheme): string {
  return lightDarkColour(String((princetronicsTheme.tokens as Record<string, unknown>)[token]), scheme);
}

function siteColour(name: string, scheme: Scheme): string {
  const declared = new RegExp(`${name}:(?:light-dark\\((#[0-9a-f]{6}),(#[0-9a-f]{6})\\)|(#[0-9a-f]{6}));`, 'i');
  const match = declared.exec(siteColoursCss());
  if (!match) throw new Error(`${name} is not a hex colour or a light and dark hex pair in the site colours`);
  return match[3] ?? match[scheme === 'light' ? 1 : 2]!;
}

const wires = ['black', 'red', 'orange', 'yellow', 'green', 'blue'];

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

    it(`the plugs show on the muted background in ${scheme} mode`, () => {
      const background = tokenColour('--color-background-muted', scheme);
      expect(contrastRatio(siteColour('--site-plug', scheme), background)).toBeGreaterThanOrEqual(3);
    });

    for (const wire of wires) {
      it(`the ${wire} wire shows on the muted background in ${scheme} mode`, () => {
        const background = tokenColour('--color-background-muted', scheme);
        expect(contrastRatio(siteColour(`--site-wire-${wire}`, scheme), background)).toBeGreaterThanOrEqual(3);
      });
    }
  }

  it('light text reads on the workbench, and dark text on sky', () => {
    expect(contrastRatio(palette.sheet, palette.workbench)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(palette.silver, palette.workbench)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(palette.onSky, palette.sky)).toBeGreaterThanOrEqual(4.5);
  });

  it('dark text reads on the ready green', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const ratio = contrastRatio(siteColour('--site-on-sky', scheme), siteColour('--site-ready', scheme));
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  });

  for (const bar of ['SiteHeader', 'SiteFooter']) {
    it(`text and the keyboard focus ring show on the charcoal of ${bar}`, () => {
      const source = readFileSync(`src/components/site/${bar}.astro`, 'utf8');
      expect(source).toContain('background: var(--site-charcoal)');
      expect(source).toMatch(/:focus-visible \{\s*outline: 3px solid var\(--site-sky\)/);
      for (const scheme of ['light', 'dark'] as const) {
        const background = siteColour('--site-charcoal', scheme);
        expect(contrastRatio(siteColour('--site-silver', scheme), background)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(siteColour('--site-on-charcoal', scheme), background)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(siteColour('--site-sky', scheme), background)).toBeGreaterThanOrEqual(3);
      }
    });
  }
});
