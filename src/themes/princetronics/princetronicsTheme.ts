import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

export const palette = {
  charcoal: '#33363b',
  charcoalDeep: '#17191c',
  sky: '#6eb9d4',
  onSky: '#1d2a31',
  skyDeep: '#1c6b8c',
  skyLight: '#86cbe4',
  skyWash: '#e0f1f7',
  skyShade: '#2b4854',
  desk: '#e4e6e9',
  deskDark: '#1f2125',
  sheet: '#ffffff',
  sheetDark: '#2a2d32',
  side: '#f1f2f4',
  sideDark: '#24272b',
  ink: '#3a3e45',
  inkDark: '#dfe2e6',
  soft: '#62676f',
  softDark: '#adb2ba',
  silver: '#c3c8ce',
  key: '#363d49',
  keyEdge: '#14171a',
  workbench: '#1d2023',
  ready: '#8fd9a8',
  wireBlack: '#17191c',
  wireBlackDark: '#68717e',
  wireRed: '#c8302f',
  wireRedDark: '#cf3534',
  wireOrange: '#eb6012',
  wireOrangeDark: '#ee6a1f',
  wireYellow: '#ac8715',
  wireYellowDark: '#e3b21c',
  wireGreen: '#2f9e57',
  wireBlue: '#1f4fa3',
  wireBlueDark: '#2e6cd7',
} as const;

const systemSans = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

const readingTokens = {
  '--text-body-leading': '1.6',
  '--text-large-weight': 'var(--font-weight-normal)',
};

const charcoalBar = {
  backgroundColor: `light-dark(${palette.charcoal}, ${palette.charcoalDeep})`,
  '--color-text-primary': palette.sheet,
  '--color-text-secondary': palette.silver,
  '--color-text-accent': palette.sky,
  '--color-icon-primary': palette.sheet,
  '--color-tint-hover': palette.sheet,
  '--color-overlay-hover': '#ffffff14',
  '--color-overlay-pressed': '#ffffff24',
  '--focus-outline-color': palette.sky,
};

export const princetronicsTheme = defineTheme({
  name: 'princetronics',
  extends: neutralTheme,

  typography: {
    scale: { base: 18, ratio: 1.2 },
    body: { family: 'Titillium Web', fallbacks: systemSans },
    heading: {
      family: 'Titillium Web',
      fallbacks: systemSans,
      weights: { 1: 'normal', 2: 'normal', 3: 'normal', 4: 'semibold' },
    },
    code: {
      family: 'ui-monospace',
      fallbacks: '"SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
  },

  adaptations: {
    rules: [
      // Neutral's own touch rule would otherwise shrink the text on tablets.
      // A rule's type scale resets the reading tokens, so each rule repeats them.
      {
        when: { pointer: 'coarse', width: { below: 'lg' } },
        value: { typography: { scale: { base: 18, ratio: 1.2 } }, tokens: readingTokens },
      },
      {
        when: { width: { below: 'md' } },
        value: { typography: { scale: { base: 17, ratio: 1.15 } }, tokens: readingTokens },
      },
    ],
  },

  tokens: {
    '--color-background-surface': [palette.sheet, palette.sheetDark],
    '--color-background-body': [palette.desk, palette.deskDark],
    '--color-background-card': [palette.sheet, palette.sheetDark],
    '--color-background-popover': [palette.sheet, palette.sheetDark],
    '--color-background-muted': [palette.side, palette.sideDark],

    '--color-accent': [palette.skyDeep, palette.sky],
    '--color-on-accent': [palette.sheet, palette.onSky],
    '--color-accent-muted': [palette.skyWash, palette.skyShade],

    '--color-text-primary': [palette.ink, palette.inkDark],
    '--color-text-secondary': [palette.soft, palette.softDark],
    '--color-text-accent': [palette.skyDeep, palette.skyLight],
    '--color-icon-primary': [palette.ink, palette.inkDark],
    '--color-icon-secondary': [palette.soft, palette.softDark],
    '--color-icon-accent': [palette.skyDeep, palette.skyLight],

    // Titillium Web has no 500, and a browser would fall back to 400.
    '--font-weight-medium': '600',

    '--radius-inner': '0.375rem',
    '--radius-element': '0.625rem',
    '--radius-container': '0.75rem',

    ...readingTokens,
  },

  components: {
    heading: { 'type:display-2+level:1': { fontWeight: '300' } },
    link: {
      'color:accent': { textDecorationLine: 'underline', textUnderlineOffset: '3px', textDecorationThickness: '1px' },
    },
    'top-nav': { base: charcoalBar },
    section: { 'variant:charcoal': charcoalBar },
  },
});
