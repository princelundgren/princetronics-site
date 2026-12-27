import { palette } from './princetronicsTheme';

const lightDark = (light: string, dark: string) => `light-dark(${light},${dark})`;

const colours = {
  charcoal: lightDark(palette.charcoal, palette.charcoalDeep),
  sky: palette.sky,
  'on-sky': palette.onSky,
  'on-charcoal': palette.sheet,
  silver: palette.silver,
  key: palette.key,
  'key-edge': palette.keyEdge,
  workbench: palette.workbench,
  ready: palette.ready,
  plug: lightDark(palette.charcoal, palette.softDark),
  'wire-black': lightDark(palette.wireBlack, palette.wireBlackDark),
  'wire-red': lightDark(palette.wireRed, palette.wireRedDark),
  'wire-orange': lightDark(palette.wireOrange, palette.wireOrangeDark),
  'wire-yellow': lightDark(palette.wireYellow, palette.wireYellowDark),
  'wire-green': palette.wireGreen,
  'wire-blue': lightDark(palette.wireBlue, palette.wireBlueDark),
};

/**
 * A CSS rule on `html` declaring the `--site-*` colours, for what the theme has no token for. `light-dark()` values
 * follow the `color-scheme` of the element that uses them.
 */
export function siteColoursCss(): string {
  const declarations = Object.entries(colours).map(([name, value]) => `--site-${name}:${value};`);
  return `html{${declarations.join('')}}`;
}
