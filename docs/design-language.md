# PrinceTronics design language

The look of the original PrinceTronics site, made readable on every screen. The values live in
`src/themes/princetronics/princetronicsTheme.ts`; this page says what each one is for.

## Character

White pages, and posts as a white sheet on a grey desk, between a charcoal header and footer, with sky blue from the
logo. Real photos of real builds, Prince's own words, and something useful in every corner. Never a product landing
page: no hero slogans, no call-to-action banners.

## Colour

| Role | Name | Light | Dark | Use |
|---|---|---|---|---|
| Primary | Charcoal | `#33363b` | `#17191c` | Header and footer |
| Secondary | Sky | `#6eb9d4` | `#6eb9d4` | The logo plate, the line under the current menu item, the parts list's heading strip, the pressed topic filter, the line under a post card you point at, the current dot beside the tour and the keyboard focus ring on charcoal; dark text on it, never white |
| Action | Deep sky | `#1c6b8c` | `#86cbe4` | Links; buttons use `#1c6b8c` in light and Sky in dark |
| Desk | | `#e4e6e9` | `#1f2125` | Astryx's page background; it shows around a post's sheet and behind the front page's cards and *About me*; other pages cover it |
| Sheet | | `#ffffff` | `#2a2d32` | Where people read |
| Side | | `#f1f2f4` | `#24272b` | Bands that set lists apart from the text: a post's sidebar, and up to 900px wide its parts list, other posts and *Hi, I'm …* box |
| Text | Ink | `#3a3e45` | `#dfe2e6` | Titles and body |
| Quiet text | Soft | `#62676f` | `#adb2ba` | Dates, captions, notes |
| Text on charcoal | White | `#ffffff` | `#ffffff` | The current menu item, the light/dark switch and footer links |
| Quiet text on charcoal | Silver | `#c3c8ce` | `#c3c8ce` | Other menu items and the site name in the footer |

Sky is too light for text on white: a link in the text is Deep sky, and underlined.

## Type

Titillium Web for everything, served from the site; the system monospace for code. The logo is an image, so its serif
is never used for text.

| Style | Desktop | Below 768px | Weight |
|---|---|---|---|
| Page title | 45px | 34px | 300 |
| Section title (`h2`) | 26px | 22px | 400 |
| Intro line, `h3` | 22px | 20px | 400 |
| Body | 18px, 1.6 line height | 17px | 400 |
| Menu and footer | 16px | 16px | 400 |
| Dates and captions | 15px | 15px | 400 |

Weight 600 marks small headings (`h4` and below) and the pins, parts and actions a reader must not miss. Text columns
stay under about 85 characters.

The front page is read from further off, so its headings are larger:

| Style | Desktop | Up to 600px | Weight |
|---|---|---|---|
| Greeting, the name in 600 | 46 to 88px with the window | the same | 300 |
| Line under the greeting | 21px | 18px | 400 |
| Tour stop title | 30 to 44px with the window | the same | 300 |
| *All posts* and *About me* | 42px | 34px | 300 |
| Card title | 24px | 24px | 400 |

## The workbench

The top of the front page is dark in light and dark mode alike: the bench, faded into the workbench colour behind the
words, which are white, silver and sky. Its buttons are keys that sink when pressed; *Build it* is sky.

The bench is a still picture until the live 3D one takes its place. The intro ends in the still's framing, and the
page's layout doesn't move. The stills are captures of the 3D scene: take them again when the scene or its opening
camera changes. The 3D materials' colours are in `src/scripts/bench/materials.ts`, the one file outside the theme that
has any.

## Shape and pictures

- 12px corners on photos and panels, 10px on controls, as on the logo plate.
- Lines and background changes separate things. Post cards and video demos carry Astryx's low shadow.
- Photos at their own size or smaller, never stretched.

## Header and footer

The menu item for the page you are on has a sky line under it and white text; on a post, its topic's item does too.
Hover and keyboard focus draw the same line.

## Wires and photos in a post

- A two-column table headed *Pin* or *Pins* is drawn as wires on the side colour, with a plug at each end: ground black,
  power red, and the other wires in turn orange, yellow, green and blue.
- A photo marked `#beside` sits to the right of the text, up to 320px wide; in a text column narrower than 600px it
  stands on its own.

## Motion on posts

- The title, summary and demo rise into place; they are never hidden first.
- Each wire draws itself once, when reached.
- A 3px sky line along the bottom of the header shows how far you have read; up to 600px it stays at the top of the
  window.
- Nothing waits for a script to be readable. With reduced motion, nothing moves and the reading line doesn't show.

## Motion on the front page

- Cards and *About me* rise into place when reached; what is already in the window is left alone.
- Filtered cards slide to their new places.
- The dots beside the tour mark the stop in view.
- On the bench, parts drop in, wires grow and the LED blinks. A claimed part lifts under the mouse, the camera leans
  towards a pressed one and drifts after the pointer, and scrolling moves it from part to part.
- Sound plays only after a press, and nothing flashes more than three times a second.
- With reduced motion, nothing moves and the tour is a plain list; a pressed part still shows its result. A change of
  the setting is followed while the page is open.

## Site colours

Where Astryx has no token, the theme's palette is also declared as `--site-*` properties, in
`src/themes/princetronics/siteColours.ts`: charcoal and the text on it, sky and the text on it, the workbench and its
keys, the *ready* green, the wire colours and their plugs.

## Styling rule

Astryx components take their look from the theme. Only the Astro components in `src/components/site/` write styles of
their own, scoped, with colours and corners from the theme's tokens or `--site-*`, and type from the table above.
`BaseLayout` adds the few page-wide rules, inline in the head.

## Words

- Prince's own sentences, in the first person. No marketing copy.
- A post shows its topic, level and date above the title, then the summary and the demo.

## Changing it

Edit the theme file, run `npm run theme:build` and commit what it generates. CI fails when the two differ, or when
body, quiet, link, button, menu or footer text, light text on the workbench, dark text on sky or on the *ready* green,
a wire or plug on the side background, or the focus ring on charcoal drops below WCAG AA contrast.
