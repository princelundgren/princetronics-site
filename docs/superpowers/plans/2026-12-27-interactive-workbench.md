# Interactive workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The front page becomes a 3D workbench with five projects that work when pressed, and every page gets the slim header, topic menu and post layout of the approved mockup.

**Architecture:** New plain Astro components in `src/components/site/` hold the header, footer, front page and post frame, with scoped styles. Astryx keeps the text, tables, code, lists, lightbox and the cards on list pages. The front page is complete HTML first; one script adds scrolling and filters, then loads the Three.js bench when idle.

**Tech Stack:** Astro 7, React 19 with Astryx 0.7.19 (not on the front page's client side), GSAP 3.15.1, Three.js 0.188.0 with `@types/three` 0.188.0, Vitest 5.

**Spec:** `docs/superpowers/specs/2026-12-27-interactive-workbench-design.md`. "The mockup" is the approved `mock3` folder (`src/bench.js`, `src/home.js`, `src/post.js`, `style.css`, `base.css`, `build.cjs`), which the maintainer hands to the builder. It is not in this repository.

## Global Constraints

- This repository is public: fixtures are invented; no real post, bio or About text in code, tests, commits or PR text.
- Script on the front page: at most 240 KB gzip in total, at most 70 KB before the bench, and no React.
- Custom styles only in `src/components/site/`, scoped, except the few page-wide rules `BaseLayout` puts inline in the head, such as the view transition and `siteColoursCss()`. `:global()` only in `PostFrame.astro`, under its own class.
- Colours come from Astryx tokens or the `--site-*` properties (Task 1). Colour literals only in `src/scripts/bench/materials.ts` and the theme folder.
- Text meets WCAG AA in light and dark. Every page reads completely without JavaScript.
- Reduced motion: no camera moves, entrances or page fades; a press still shows its result.
- Nothing flashes more than three times a second. No sound without a press.
- Every task ends with `npm run theme:check`, `npm run check`, `npm test`, `npm run test:dist` and `npm run astryx -- doctor --built .` green, then one signed commit. A step that updates tests replaces assertions the design made false; it never deletes cover for behaviour that stays.

## Review Focus

1. A project button pressed before the 3D has loaded: the press is kept and runs when the bench is ready (Task 7).
2. The graphics context is lost, or the bench throws while loading: the still picture and plain list come back, and no dead buttons stay (Task 7).
3. A topic, or every part, with no posts: no empty menu item, filter, button or tour stop (Tasks 1, 5, 6).
4. A *Pin* table with three columns, or a two-column table without *Pin* in its header: stays an ordinary table (Task 4).
5. A parts list taller than the window: it scrolls with the page, so its last parts can be reached (Task 3).

## Pull requests

| PR | Tasks |
|---|---|
| 1. Design language, already built, with the design and this plan | none; run the five checks and open it |
| 2. Header, footer, topics | 1, 2 |
| 3. Post pages | 3, 4 |
| 4. Content repo | 8 (can start any time after PR 1; must be merged before PR 5 is deployed) |
| 5. Front page | 5, 6, 7 |

---

### Task 1: Topics, menu data and site colours

**Files:**
- Create: `src/lib/topics.ts`, `src/themes/princetronics/siteColours.ts`, `src/pages/programs.astro`
- Modify: `src/lib/navigation.ts`, `src/themes/princetronics/princetronicsTheme.ts` (new colours in `palette`), `edge/build-function.ts:11-13` (add `programs` to `RESERVED_SLUGS` and `LEAF_PAGES`), `fixtures/inventory.json` (add `https://www.princetronics.com/programs/`)
- Test: `test/topics.test.ts`, `test/design-language.test.ts`, `test-dist/list-pages.test.ts`

**Interfaces:**
- Produces:

```ts
// topics.ts
export type TopicId = 'raspberry-pi' | 'arduino' | 'programs';
export interface Topic { id: TopicId; label: string; shortLabel: string; href: string }
export const TOPICS: readonly Topic[]; // menu order
export function topicsOf(tags: string[]): TopicId[]; // never empty
export function levelOf(tags: string[]): 'Beginner' | 'Intermediate' | 'Advanced' | undefined;
// navigation.ts
export interface MenuItem { label: string; shortLabel: string; href: string; current?: 'page' | 'true' }
export function menuItems(posts: { data: { tags: string[] } }[], hasLearning: boolean, path?: string, topics?: TopicId[]): MenuItem[];
export async function siteMenu(path?: string, topics?: TopicId[]): Promise<MenuItem[]>;
// siteColours.ts
export function siteColoursCss(): string; // html{--site-charcoal:light-dark(…);…}
```

- [ ] **Step 1: Write the failing tests**

```ts
it('takes the topic from the tags, whatever their case', () => {
  expect(topicsOf(['arduino', 'Beginner'])).toEqual(['arduino']);
  expect(topicsOf(['Arduino', 'Raspberry Pi'])).toEqual(['raspberry-pi', 'arduino']);
  expect(topicsOf(['CI'])).toEqual(['programs']);
  expect(topicsOf([])).toEqual(['programs']);
});
it('reads the level tag, and none when absent', () => {
  expect(levelOf(['Arduino', 'beginner'])).toBe('Beginner');
  expect(levelOf(['Arduino'])).toBeUndefined();
});
it('leaves out a topic without posts, and Learning without entries', () => {
  const posts = [{ data: { tags: ['Arduino'] } }];
  expect(menuItems(posts, false).map((i) => i.label)).toEqual(['Arduino', 'About']);
  expect(menuItems(posts, true).map((i) => i.label)).toEqual(['Arduino', 'Learning', 'About']);
});
it('marks the page itself as "page" and a post\'s topic as "true"', () => {
  const posts = [{ data: { tags: ['Arduino'] } }];
  expect(menuItems(posts, false, '/about/').find((i) => i.href === '/about/')?.current).toBe('page');
  expect(menuItems(posts, false, '/posts/x/', ['arduino'])[0]?.current).toBe('true');
});
```

  In `design-language.test.ts`: white and `palette.silver` reach 4.5:1 on `palette.workbench`, `onSky` on `sky`. In `list-pages.test.ts`: `/programs/` lists only `pin-your-ci-actions`, as an `AstryxSectionPage`.

- [ ] **Step 2: Run `npx vitest run test/topics.test.ts`.** Expected: FAIL, module not found.
- [ ] **Step 3: Implement `topics.ts` and `menuItems`.** Match tags through `tagSlug`. Labels and links: Raspberry Pi `/tag/raspberry-pi/`, Arduino `/tag/arduino/`, Programs & Technology `/programs/` (short: *Programs*).
- [ ] **Step 4: Implement `siteColoursCss()`** from `palette`, for the colours Astryx has no token for: `--site-charcoal`, `--site-sky`, `--site-on-sky`, `--site-on-charcoal`, `--site-silver`, `--site-key`, `--site-key-edge`, `--site-workbench`, `--site-ready`, and `--site-wire-{black,red,orange,yellow,green,blue}`. Add missing values to `palette` from the mockup (`workbench` is `#1d2023`). Black and blue wires need a lighter dark-mode value, at least 3:1 on `--color-background-muted`; test that for every wire in both schemes. The theme's `tokens` accept only Astryx's own names, hence separate properties.
- [ ] **Step 5: Create `/programs/`** like `tag/[tag].astro`, with the posts whose `topicsOf` includes `programs`. An empty topic still builds the page; only its menu item goes.
- [ ] **Step 6: Run the five checks, then commit** `Add topics, the programs page and the site colours`.

### Task 2: Slim header and footer in Astro

**Files:**
- Create: `src/components/site/SiteHeader.astro`, `src/components/site/SiteFooter.astro`, `src/lib/use-theme-mode.ts`
- Modify: `src/lib/theme-mode.ts`, `src/layouts/BaseLayout.astro`, `src/components/astryx/AstryxShell.tsx`, every page that passes `showLearning`
- Delete: `src/components/astryx/AstryxTopNav.tsx`
- Test: `test/base-layout.test.ts`, `test/site-styles.test.ts`, `test-dist/site-files.test.ts`

**Interfaces:**
- Consumes: `siteMenu`, `MenuItem`, `siteColoursCss`.
- Produces: `BaseLayout` prop `menu: MenuItem[]`, replacing `showLearning` and `currentSection`; an empty `<div data-reading-progress>` in the header; `theme-mode.ts` with no React import (`useThemeMode` moves to `use-theme-mode.ts`, and its importers follow).

- [ ] **Step 1: Write the failing tests**
  - `base-layout.test.ts`: in the `Main` nav the logo link comes before the first menu item; the given `menu` renders in order with its `aria-current`; no text *Posts*; one theme button whose `aria-label` is `Dark mode`; the footer keeps Follow, RSS and About; `<style>` in the head contains `@view-transition` and a `prefers-reduced-motion: reduce` rule with `navigation: none`.
  - `site-styles.test.ts`: no file in `src/components/site/` or `src/pages/` matches `/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i` inside a `<style>` block; `:global(` appears only in `PostFrame.astro`.
  - `site-files.test.ts`: `dist/404.html` loads no script that contains `react-dom`.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Split `theme-mode.ts`,** keeping `theme-mode.test.ts` green.
- [ ] **Step 4: Build `SiteHeader.astro`** with prop `menu: MenuItem[]`: sticky, 60px, charcoal, logo 150px wide, the mockup's underline on hover and current item. The keyboard focus ring is `--site-sky` on every control, the logo link included. Under 600px the menu is one row below the logo with `shortLabel`, `overflow-x: auto`, and the header isn't sticky; `[data-reading-progress]` is then `position: fixed` at the top of the window, so Task 4's line stays visible. Its script switches the mode with `setThemeMode` and updates the button's label and icon; the button has the `hidden` attribute until the script runs.
- [ ] **Step 5: Build `SiteFooter.astro`,** move the footer out of `AstryxShell`, and wire both into `BaseLayout`. The view-transition rule and `siteColoursCss()` go in the head as inline styles.
- [ ] **Step 6: Check by hand** at 360, 390, 768, 1024, 1440 and 1920px, in light and dark: no sideways scrolling, menu reachable by keyboard, mode kept after a reload, and islands following the switch on a post page.
- [ ] **Step 7: Update the docs.** In the rebuild design, *Navigation*, *Look* (the "no custom CSS rules" paragraph becomes the styling rule) and the page list. In `docs/design-language.md`, add the current menu item, the site colours and the styling rule. In `AGENTS.md`, one line under *Conventions*: components in `src/components/site/` are plain Astro with scoped styles, so the Astryx block's "no `<div>`" and "no raw CSS" rules don't cover them. The new design gets `status: building` and `governs` for the paths so far.
- [ ] **Step 8: Run the five checks, then commit** `Replace the menu bar with a slim header and topic menu`.

### Task 3: Post frame with sidebar

**Files:**
- Create: `src/components/site/PostFrame.astro`, `src/lib/more-posts.ts`
- Modify: `src/layouts/EntryLayout.astro`, `src/components/astryx/AstryxPartsList.tsx`, `src/components/astryx/AstryxHtml.tsx` (its `VStack` gets `data-html-body="true"`)
- Delete: `src/components/astryx/AstryxEntryFrame.tsx`
- Test: `test/more-posts.test.ts`, `test/entry-components.test.ts`, `test-dist/entry-pages.test.ts`

**Interfaces:**
- Consumes: `topicsOf`, `levelOf`, `TOPICS`.
- Produces: `morePosts<T extends PostLike>(post: T, all: T[]): T[]`, where `PostLike` is `{ id: string; data: { tags: string[]; relatedPosts: { id: string }[] } }`; `PostFrame` slots `demo`, `intro`, `parts`, `steps`, `discussion`, `aside`; class `post-frame` on its root.

- [ ] **Step 1: Write the failing tests**

```ts
it('puts chosen related posts first, then the same topic, three at most, never itself', () => {
  // all is newest first: a, b, c, d are Arduino, x is CI; a.relatedPosts = [x]
  expect(morePosts(a, [a, b, c, d, x]).map((p) => p.id)).toEqual(['x', 'b', 'c']);
});
it('skips a related post that is not published', () => {
  // a.relatedPosts = [draft], and draft is not in all
  expect(morePosts(a, [a, b]).map((p) => p.id)).toEqual(['b']);
});
```

  In `entry-components.test.ts`: the parts list reads `0 of 2` with two parts. Export `partsTally(ready: number, total: number): string` and test that `partsTally(2, 2)` is `Ready to build!`.
  In `entry-pages.test.ts`, the page order becomes `data-entry-date`, `<h1`, `data-entry-summary`, `data-entry-demo`, the intro, `data-parts-list`, `id="wire-the-receiver"`, `data-entry-tags`, *Suggest a fix*, `data-more-posts`. Also: *What you'll need* occurs as one `h2`; the other posts are plain `<a>` links with no `astryx-clickable-card`; the strip shows `Arduino` and no level when there is no level tag.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Build `PostFrame.astro`.** On a white sheet, with `--color-background-body` as the desk behind it (`AstryxShell` paints white today): a strip with topic / level left and date right, then title, summary, demo, and a grid that keeps the parts list in the page once:

```css
.columns { display: grid; grid-template-columns: minmax(0, 1fr) 330px; grid-template-rows: auto 1fr auto; }
.intro { grid-area: 1 / 1; }
.steps { grid-area: 2 / 1 / span 2; }
.parts { grid-area: 1 / 2 / span 2; }
.aside { grid-area: 3 / 2; }
.columns:not(:has(.parts)) .aside { grid-area: 1 / 2 / span 3; }
/* below 901px: one column, in document order: intro, parts, steps, aside */
```

  The source-code button sits under the demo. Tags, *Suggest a fix* and old comments end the `steps` cell. The `area`, *Guide* and *Video* tokens leave the post page; the schema keeps `area`.
- [ ] **Step 4: Make the parts list stick** at `top: 60px` only when its height is under `innerHeight - 60`, through a `ResizeObserver` that toggles `data-sticky`. No script means no sticking.
- [ ] **Step 5: Check by hand** at the six widths with a 3-part and a 20-part list, and that ticks survive resizing from 1440 to 390px.
- [ ] **Step 6: Update the rebuild design's *Content model*, and in `docs/design-language.md` the desk and what a post shows first; run the five checks, then commit** `Give posts a sidebar with parts and more posts`.

### Task 4: Wire tables, photos beside text and reading motion

**Files:**
- Create: `src/lib/wiring.ts`, `src/scripts/post.ts`
- Modify: `src/components/astryx/AstryxHtml.tsx`, `src/components/astryx/AstryxMdx.tsx` (`table`, `td` pass `data-*` and `style` on), `src/components/site/PostFrame.astro`, `package.json` (`gsap`), `fixtures/content/posts/read-433mhz-codes.mdx` (an invented two-column pin table and one `#beside` image served from the fixture's `public/`)
- Test: `test/wiring.test.ts`, `test-dist/entry-pages.test.ts`

**Interfaces:**
- Produces:

```ts
export type WireColour = 'black' | 'red' | 'orange' | 'yellow' | 'green' | 'blue';
export function wireColours(header: string[], rows: string[][]): WireColour[] | undefined; // undefined: not a wire table
export function markWiring(tree: Root): Root; // hast: data-wiring on the table, --wire on each body row's first cell
```

- [ ] **Step 1: Write the failing tests**

```ts
it('draws ground black, power red, and signals in turn', () => {
  expect(wireColours(['Arduino Pin', 'Receiver Pins'], [['GND', 'GND'], ['5V', 'VCC'], ['D2', 'Data'], ['D3', 'Clock']]))
    .toEqual(['black', 'red', 'orange', 'yellow']);
});
it('knows 3.3V and 3,3 V as power, in either column', () => {
  expect(wireColours(['Pin', 'Module'], [['3.3V', 'IN'], ['OUT', '3,3 V']])).toEqual(['red', 'red']);
});
it('starts the signal colours over after blue', () => {
  const rows = ['1', '2', '3', '4', '5'].map((n) => [n, 'x']);
  expect(wireColours(['Pin', 'Part'], rows)).toEqual(['orange', 'yellow', 'green', 'blue', 'orange']);
});
it('knows a pin table by "Pins" alone', () => {
  expect(wireColours(['Pins', 'Part'], [['GND', 'GND']])).toEqual(['black']);
});
it('leaves other tables alone', () => {
  expect(wireColours(['Pin', 'Name', 'Use'], [['1', 'a', 'b']])).toBeUndefined();
  expect(wireColours(['Shipping', 'Price'], [['a', 'b']])).toBeUndefined();
});
```

  In `entry-pages.test.ts`: the fixture's table has `data-wiring` and still has `<th` and `<td` with its text.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement `wiring.ts`** and call `markWiring` between parse and render in `AstryxHtml`. *Pin* or *Pins* matches as a whole word, any case (`/\bpins?\b/i`).
- [ ] **Step 4: Style it in `PostFrame.astro` with `:global()`.** The wire is a pseudo-element of the first cell, coloured by `var(--wire)`. For floats to work, the post's `[data-html-body]` becomes `display: block` with `margin-top` between children; `img[src$="#beside"]` floats right at 320px above 600px, and headings, tables and other images clear it. The mark only works on addresses from the site root, such as `/wp-content/…`: Astro skips the import of a relative path that ends in `#beside`.
- [ ] **Step 5: Write `post.ts`** from the mockup's `src/post.js`: reading progress, the entrance of the start, and wires drawn once when reached. Nothing runs under reduced motion.
- [ ] **Step 6: Check by hand** at the six widths, with reduced motion, that the lightbox opens a `#beside` photo, and that the progress line shows at 390px once the header has scrolled away.
- [ ] **Step 7: Add wires and post motion to `docs/design-language.md`, run the five checks, then commit** `Draw pin tables as wires and add reading motion`.

### Task 5: Bench claims and the home page's words

**Files:**
- Create: `src/lib/bench-parts.ts`, `fixtures/content/pages/home.md`, `fixtures/content/pages/home/portrait.jpg` (an invented picture)
- Modify: `src/lib/schemas.ts`, `src/content.config.ts`, `src/lib/pages.ts`, `src/layouts/EntryLayout.astro`, `src/components/site/PostFrame.astro`, two fixture posts (`bench: led` on `fpv-drone`, `bench: radio` on `read-433mhz-codes`)
- Test: `test/bench-parts.test.ts`, `test/schemas.test.ts`, `test-dist/entry-pages.test.ts`

**Interfaces:**
- Produces:

```ts
export const BENCH_PARTS: readonly { id: PartId; button: string; name: string }[];
export type PartId = 'led' | 'dice' | 'buzzer' | 'sound' | 'radio';
export function benchStops<T extends { id: string; data: { bench?: PartId } }>(posts: T[]): { part: PartId; post: T }[]; // BENCH_PARTS order
export async function requireHomePage(): Promise<HomePage>; // greeting, name, summary, portrait, portraitAlt, entry
```

- [ ] **Step 1: Write the failing tests**

```ts
it('orders stops as on the bench and skips unclaimed parts', () => {
  expect(benchStops([radioPost, ledPost, plainPost]).map((s) => s.part)).toEqual(['led', 'radio']);
  expect(benchStops([plainPost])).toEqual([]);
});
it('fails when two posts claim one part, naming both', () => {
  expect(() => benchStops([ledPost, otherLedPost])).toThrow(/led.*led-post.*other-led-post/);
});
```

  `schemas.test.ts`: `bench: 'led'` parses, `bench: 'motor'` fails. `entry-pages.test.ts`: a post's sidebar shows the fixture's greeting, name and summary.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.** Buttons: *Blink it, Roll it, Play it, Clap, Send it*. Names: *LED, Dice, Buzzer, Sound, 433 MHz*. `pageSchema` becomes `makePageSchema(image)`, with `greeting`, `name`, `portrait` and `portraitAlt` optional; `requireHomePage` throws, naming the file and the missing field.
- [ ] **Step 4: Add the *Hi, I'm …* box** to the post sidebar, last.
- [ ] **Step 5: Update the rebuild design's *Content model* and *Content folder contract*, run the five checks, then commit** `Let posts claim a bench part and read the home page's words`.

### Task 6: The front page without 3D

**Files:**
- Create in `src/components/site/`: `Workbench.astro` (opening, stops, rail, Serial Monitor), `PostGrid.astro`, `PostCard.astro`, `AboutMe.astro`; `src/scripts/home.ts`; `src/assets/bench-wide.webp`, `src/assets/bench-tall.webp`; `test-dist/script-size.ts`
- Modify: `src/pages/index.astro`, `src/layouts/BaseLayout.astro` (a named `head` slot), `src/lib/entry-cards.ts` (drop `filterHomeEntries`, `HomeFeedFilter`; `toEntryCards` returns `EntryCard`, which extends `AstryxEntryCardProps` with `topics` and `level`)
- Delete: `src/components/astryx/AstryxHomePage.tsx`, `test/home-page.test.ts` (its `topTopics` test moves to `test/entry-cards.test.ts`)
- Test: `test-dist/list-pages.test.ts`, `test-dist/front-page.test.ts`

**Interfaces:**
- Consumes: `benchStops`, `BENCH_PARTS`, `requireHomePage`, `TOPICS`, `topicsOf`, `levelOf`.
- Produces: `[data-workbench]` around `[data-stage]` (a `<picture>` and an empty `<canvas aria-hidden="true">`), `[data-run="<PartId>"]` buttons, `[data-stop="<PartId>"]` sections, `[data-serial]`; `html[data-bench]` as `wanted`, `live` or `off`; `scriptSizes(page: string): { initial: number; total: number }`.

- [ ] **Step 1: Write the failing tests,** all on `dist/index.html`
  - `<h1` holds the fixture's greeting and name; the newest post is linked by title before the first stop; *See all posts* links `/posts/`.
  - Two stops, `led` then `radio`, each with topic, date, title, summary and a *Build it* link. All `data-run` buttons are in the HTML with the `hidden` attribute.
  - Every published post is one card with one `<a>`, newest first; the filter bar is `hidden`, with *All* plus only topics that have posts.
  - No `astro-island`. `scriptSizes('index.html')` gives `initial <= 70 * 1024`, `total <= 240 * 1024`, and no reached file contains `react-dom`.
  - `scriptSizes` follows module scripts in the page, their static imports (initial) and dynamic `import()` (total), counts inline scripts, and sums gzip sizes. Test it on a small temporary folder with one script of each kind, so a broken reader can't pass by finding nothing.
- [ ] **Step 2: Run `npm run test:dist`.** Expected: FAIL.
- [ ] **Step 3: Build the components** from the mockup's markup and styles. The base state is `off`: still picture, then the stops as a plain list. An inline script in `BaseLayout`'s `head` slot sets `data-bench="wanted"` when `WebGL2RenderingContext` exists and `navigator.connection?.saveData` isn't true; the full-height tour layout applies to `wanted` and `live`, so loading the 3D moves nothing.
- [ ] **Step 4: Write `home.ts`** from the mockup's `src/home.js`, without the bench: filters with Flip (they unhide the bar, update the count and `aria-pressed`), card and *About me* entrances, and in-page links.
- [ ] **Step 5: Add temporary still pictures** rendered from the mockup, at 1920 and 780px wide, at most 80 KB each. Task 7 replaces them.
- [ ] **Step 6: Check by hand** at the six widths with JavaScript off, with reduced motion, and with a fixture copy where no post claims a part.
- [ ] **Step 7: Update the rebuild design's *Home*, run the five checks, then commit** `Rebuild the front page around the workbench`.

### Task 7: The 3D bench

**Files:**
- Create in `src/scripts/bench/`: `materials.ts` (every 3D colour), `parts.ts`, `actions.ts`, `camera.ts`, `index.ts`; `src/scripts/load-bench.ts`
- Modify: `src/scripts/home.ts`, `src/assets/bench-*.webp`, `package.json` (`three`, `@types/three`)
- Test: `test/load-bench.test.ts`, `test-dist/front-page.test.ts` (unchanged, still under budget)

**Interfaces:**
- Produces:

```ts
export interface Bench {
  run(part: PartId, byUser: boolean): void;
  leanTo(part: PartId): void;
  startTour(stops: HTMLElement[]): void; // no-op under reduced motion
  dispose(): void;
}
export interface BenchOptions { claimed: PartId[]; reduced: boolean; onLog(text: string): void; onPick(part: PartId): void; onLost(): void }
export function createBench(canvas: HTMLCanvasElement, options: BenchOptions): Bench;
// load-bench.ts
export function benchLoader(load: () => Promise<Bench>, setState: (state: 'live' | 'off') => void): {
  start(): Promise<void>;
  press(part: PartId): void;
  lost(): void;
};
```

- [ ] **Step 1: Write the failing tests** with a fake `Bench`

```ts
it('keeps a press made while loading, the last one only, and runs it once', async () => {
  loader.press('led'); loader.press('dice');
  await loader.start();
  expect(bench.run.mock.calls).toEqual([['dice', true]]);
});
it('loads one bench when idle time and a press both start it', async () => {
  await Promise.all([loader.start(), loader.start()]);
  expect(load).toHaveBeenCalledOnce();
});
it('goes off when loading fails, and a later press does nothing', async () => {
  const failing = vi.fn(() => Promise.reject(new Error('no WebGL')));
  const failed = benchLoader(failing, setState);
  await failed.start();
  failed.press('led');
  await failed.start();
  expect(failing).toHaveBeenCalledOnce();
  expect(setState.mock.calls).toEqual([['off']]);
});
it('goes off and disposes the bench when the context is lost', async () => {
  await loader.start(); loader.lost();
  expect(setState).toHaveBeenLastCalledWith('off');
  expect(bench.dispose).toHaveBeenCalledOnce();
});
```

- [ ] **Step 2: Run `npx vitest run test/load-bench.test.ts`.** Expected: FAIL.
- [ ] **Step 3: Implement `load-bench.ts`,** and, only when `html[data-bench]` is `wanted`, call it from `home.ts` with `() => import('./bench')` on `requestIdleCallback` (`setTimeout` of 200 ms where missing), or at once on a first press. `start()` loads once, however often it is called. Buttons show in `wanted` and `live`, and hide in `off`. A failure is logged with `console.error`.
- [ ] **Step 4: Port `bench.js` to the five files,** in strict TypeScript, keeping the mockup's sizes, timings and camera values. Changes: only `claimed` parts react to the pointer; `webglcontextlost` calls `onLost`; `dispose` removes listeners and frees the renderer. Keep that drawing stops 2.6 seconds after the last change and when off screen, that the LED blinks five times and stays on, and the eight-note tune.
- [ ] **Step 5: Replace the still pictures** with captures of this bench after its intro, in the opening camera at the same two sizes, so the swap isn't visible.
- [ ] **Step 6: Check in a browser** at the six widths: every button, part and stop; the tour both ways; a press right after load; keyboard only; reduced motion; WebGL disabled; `WEBGL_lose_context`; data saving on, where no bench script is requested and the still picture stays; axe with no violations; a median frame of 17 ms or less while scrolling.
- [ ] **Step 7: Check on a real phone:** scrolling is smooth and the buzzer sounds right. This one needs Prince.
- [ ] **Step 8: Add the workbench and motion rules to `docs/design-language.md`, set the design to `status: live` with its full `governs` and `verified` date, run the five checks, then commit** `Add the 3D workbench`.

### Task 8: Words and claims in the content repo

**Files (content repo):** `pages/home.md`, `pages/home/portrait.jpeg`, five posts' frontmatter, `#beside` on the chosen photos' addresses.

- [ ] **Step 1: Write `home.md`** with `title`, `greeting`, `name`, `summary`, `portrait`, `portraitAlt` and the *About me* body, in words Prince has approved.
- [ ] **Step 2: Add `bench`** to the five posts, the Arduino one where two fit, and `#beside` to the photos the mockup set beside the text, plus any Prince picks.
- [ ] **Step 3: Build it with the platform commit that repo pins.** Expected: PASS, since unknown frontmatter is ignored.
- [ ] **Step 4: After PR 5 merges, build with that commit,** run its checks, look at the front page and three posts, then move the pin.
