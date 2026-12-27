# PrinceTronics design language

The look of the original PrinceTronics site, made readable on every screen. The values live in
`src/themes/princetronics/princetronicsTheme.ts`; this page says what each one is for.

## Character

White pages between a charcoal header and footer, with sky blue from the logo. Real photos of real builds, Prince's own
words, and something useful in every corner. Never a product landing page: no hero slogans, no call-to-action banners
(the front page still has an RSS banner; the interactive workbench removes it).

## Colour

| Role | Name | Light | Dark | Use |
|---|---|---|---|---|
| Primary | Charcoal | `#33363b` | `#17191c` | Header and footer |
| Secondary | Sky | `#6eb9d4` | `#6eb9d4` | The logo plate, and the keyboard focus ring on charcoal; dark text on it, never white |
| Action | Deep sky | `#1c6b8c` | `#86cbe4` | Links; buttons use `#1c6b8c` in light and Sky in dark |
| Desk | | `#e4e6e9` | `#1f2125` | Astryx's page background; every page covers it with a sheet |
| Sheet | | `#ffffff` | `#2a2d32` | Where people read |
| Side | | `#f1f2f4` | `#24272b` | Bands that set lists apart from the text |
| Text | Ink | `#3a3e45` | `#dfe2e6` | Titles and body |
| Quiet text | Soft | `#62676f` | `#adb2ba` | Dates, captions, notes |
| Text on charcoal | White | `#ffffff` | `#ffffff` | Header and footer text and icons |
| Quiet text on charcoal | Silver | `#c3c8ce` | `#c3c8ce` | Footer links and site name |

Sky is too light for text on white: a link in the text is Deep sky, and underlined.

## Type

Titillium Web for everything, served from the site; the system monospace for code. The logo is an image, so its serif
is never used for text.

| Style | Desktop | Below 768px | Weight |
|---|---|---|---|
| Page title | 45px | 34px | 300 |
| Section title (`h2`) | 26px | 22px | 400 |
| Body | 18px, 1.6 line height | 17px | 400 |
| Dates and captions | 15px | 15px | 400 |

Weight 600 marks the pins, parts and actions a reader must not miss. Text columns stay under about 85 characters.

## Shape and pictures

- 12px corners on photos and panels, 10px on controls, as on the logo plate.
- Lines and background changes separate things. Post cards, the parts list and video demos carry Astryx's low shadow.
- Photos at their own size or smaller, never stretched.

## Words

- Prince's own sentences, in the first person. No marketing copy.
- A post shows its area above the title, and its date after the summary and demo.

## Changing it

Edit the theme file, run `npm run theme:build` and commit what it generates. CI fails when the two differ, or when
body, quiet, link, button or footer text, or the focus ring on charcoal, drops below WCAG AA contrast.
