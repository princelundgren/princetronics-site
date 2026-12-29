---
status: live
verified: 2026-12-28
governs:
  - src/assets/bench-*.webp
  - src/components/site/**
  - src/layouts/BaseLayout.astro
  - src/layouts/EntryLayout.astro
  - src/lib/bench-parts.ts
  - src/lib/entry-cards.ts
  - src/lib/more-posts.ts
  - src/lib/navigation.ts
  - src/lib/theme-mode.ts
  - src/lib/wiring.ts
  - src/pages/index.astro
  - src/scripts/bench/**
  - src/scripts/home.ts
  - src/scripts/load-bench.ts
  - src/scripts/post.ts
  - src/lib/topics.ts
  - src/lib/use-theme-mode.ts
  - src/pages/programs.astro
  - src/themes/princetronics/**
---

# Interactive workbench: design

## Intent

The rebuild should feel like Prince's own site, as the WordPress one did, and be fun to use. The front page becomes a 3D
workbench with five real projects that work when pressed, and post pages get small motion that helps someone build.
Prince approved the direction from a working mockup (2026-12-27).

## Goals

- A visitor can press a project within seconds, and reach every post without going through the tour.
- The site keeps its speed: the front page ships less script than it does today.
- Every page reads completely without the animation: by keyboard, with a screen reader, with reduced motion, and
  without WebGL or JavaScript.

## Non-goals

- 3D anywhere but the front page.
- A tool for building new 3D parts. A sixth part is a code change.
- Holding up the move from WordPress. This can ship before or after the cut-over.

## Anti-goals (it fails even if it works)

- Slogans, invented claims or filler text.
- Sound that plays without a press.
- A new post that nobody finds because the tour is in the way.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| **A (recommended)** | Header, footer, front page and post frame are plain Astro components with their own scoped styles, using the theme's colours. Astryx keeps the text, tables, code, lists and lightbox, and the cards on `/posts/` and tag pages. | Allows the approved look, and drops React from the front page. Ends the rule against custom styles, within limits set below. |
| B | Everything stays in Astryx components, with the 3D as one React island. | Keeps the rule, but Astryx has no component for the tour, and the 3D would come on top of today's script. |
| C | Drop Astryx everywhere. | One way of styling, but every working page is rebuilt for no visible gain. |

## Front page

**Opening.** The workbench fills the screen, with the greeting, a short bio, five buttons and *See all posts*. The
newest post is linked there by title *(my call: otherwise a new post sits below the tour)*. Parts drop in, wires grow
and the LED blinks.

**The five parts.** Each responds the same way to its button, to a click on the part, and in its tour stop:

| Part | Button | What it does |
|---|---|---|
| `led` | Blink it | Blinks five times, then stays on (with reduced motion, each press switches it on or off) |
| `dice` | Roll it | Shakes, then shows 1 to 6 |
| `buzzer` | Play it | Plays eight notes written for the site, not the Mario theme, and lights the seven LEDs on a press (unless motion is reduced) |
| `sound` | Clap | Lights four to seven of the seven LEDs |
| `radio` | Send it | Shows a received code |

In the opening view the camera leans towards the pressed part and back. On wide screens a small Serial Monitor prints
the result.

A press while a part's animation still runs restarts neither its light nor its rings, so that presses in a row never
flash faster; a roll in progress finishes. The result of the visitor's own press, never the tour's, is announced to
screen readers at every width, from a status line that isn't shown; the Serial Monitor only repeats it, and is hidden
from them.

**Tour.** Scrolling moves the camera from part to part. Each stop shows the post's topic, level, date, title and
summary, the part's button, and *Build it*, which opens the post. Dots at the side jump between stops on wide screens. A
stop runs its part when the scrolling stays on it, so a jump runs only the part landed on.

**Posts.** Every post as a card, newest first, with topic filters. The cards here are plain Astro ones around a real
link: an Astryx `ClickableCard` only reacts to a mouse once React has loaded, and this page loads none. **About me**
follows: portrait, text, LinkedIn.
Today's video carousel, topic chips and RSS banner go; RSS stays in the footer and on Follow.

### Which post a part belongs to

A post claims a part with an optional field, `bench: led | dice | buzzer | sound | radio`. Two published posts claiming
the same part fail the build; a draft, seen only in local preview, gets a part no published post claims. A part nobody
claims stays on the bench as scenery, without a button or a stop. With no claims at all, the opening shows no buttons
and there is no tour.

Where two posts fit a part (`led`, `radio`), the Arduino one claims it, as in the mockup *(my call)*.

### Where the words live

In the content repo, as `pages/home.md`: `greeting`, `name`, `summary` and the `title` every page needs in its
frontmatter, with `portrait` and `portraitAlt`, and *About me* as its body. Prince approves its words, and the
platform's own few (button names, Serial Monitor lines), before they go live.
Like `pages/about.md`, the build fails without it. The fixtures get an invented one.

## Topics and menu

A post's topic comes from its tags: `Arduino`, `Raspberry Pi`, or *Programs & Technology* when it has neither. Its level
is the tag `Beginner`, `Intermediate` or `Advanced`, and is left out when absent. A post with both boards counts as both.

**Header.** Slim and charcoal, small logo to the left of the menu, no tagline: Raspberry Pi (`/tag/raspberry-pi/`),
Arduino (`/tag/arduino/`), Programs & Technology (`/programs/`, a new page listing those posts), Learning once it has
entries, and About. *Posts* leaves the menu; `/posts/` stays, linked as *See all posts*. An item whose page would be
empty is hidden. On phones the menu is one row under the logo, with *Programs* as the short name (also up to 900px, so the
menu fits beside the logo), and scrolls sideways if Learning makes it too wide, starting where the current item shows.
The light/dark switch stays, as an icon at the right end *(my call: the mockup follows the device only)*.

## Post pages

- A white sheet with a sidebar: *What you'll need*, up to three more posts (`relatedPosts` first, then the same topic),
  and a short *Hi, I'm Prince!* box from `pages/home.md`. The other posts are plain links, for the same reason as the
  front page's cards. A post without a guide has no parts list.
- *What you'll need* exists once in the page: in the sidebar on wide screens, staying in view while reading when it fits
  the window; above the steps on phones. It counts what is ticked, up to *Ready to build!*
- A table with two columns, at least one headed with *Pin* or *Pins*, is drawn as wires. Its text stays a real table.
  Ground is black, power (`5V`, `3.3V`, `3V3`, `VCC`) red, and other wires take turns through the remaining colours.
  Wires draw themselves once, when reached.
- A thin line in the header shows reading progress. On phones, where the header scrolls away, it stays at the top of the
  window. With reduced motion it doesn't show.
- A photo sits beside the text on wide screens when its address in the post ends in `#beside`, which works for addresses
  from the site root such as `/wp-content/…` *(my call: width alone would also catch screenshots and pin diagrams)*.
- Video, source link, tags, *Suggest a fix*, lightbox and old comments keep working as they do now.

## Motion

- **GSAP** (scrolling, filters) and **Three.js** (the bench), both bundled and served from the site, with their licence
  notices, and React's, kept in the built files. Three.js is MIT. GSAP is not open source, but its standard licence
  allows free use on any website; what it forbids is building a visual animation tool that competes with Webflow's.
- Pages fade into each other with the browser's own view transitions. The rule sits inline in the page head: loaded
  from a stylesheet, it failed in 10 of 18 navigations in Chromium.
- With reduced motion: no camera moves, no entrances, no fades. Pressing a part in the opening still shows its result
  beside the bench; the stops below become a plain list without repeat part buttons, since the bench stays at the top of
  the page. A change of the setting while the page is open rebuilds the bench with it.
- Nothing flashes more than three times a second, and the 3D stops drawing when nothing moves or it is off screen.

## Speed

Compressed script, measured 2026-12-27: today's front page 314 KB; GSAP with its two plugins 54 KB; the bench with
Three.js 153 KB.

- **Budget:** at most 240 KB on the front page, of which at most 70 KB loads before the bench. The front page
  loads no React. A test on the built site fails above either number.
- The opening shows a still picture of the bench at once. The 3D loads when the page is idle and replaces it in the same
  spot: the intro ends in the still's framing, and the page's layout doesn't move.
- The still picture stays when WebGL is missing, the 3D fails to load, or the visitor's browser asks to save data. The
  part buttons are then hidden, and the stops become a plain list of the five posts.
- A button pressed before the 3D arrives takes effect when it does, without sound: a tune that starts seconds after
  the press would be sound nobody asked for then.

## Styling rule

Replaces "no custom CSS rules" in the rebuild design:

- Custom styles live only in the Astro components listed under approach A, scoped to them. The parts list, and tables
  and images in a post's text, come from React and don't get Astro's scope, so the post frame styles those through
  `:global()` under its own class, and nothing else does. `BaseLayout` puts the few page-wide rules, such as the view
  transition and the `--site-*` colours, inline in the head.
- Colours and corners come from the theme's tokens, or from `--site-*` colours generated from the same palette where Astryx
  has no token. A hex value, a colour function, `white` or `black` written into a component fails a test. The 3D materials
  are the exception, in one file. Type follows the table in `docs/design-language.md`.
- Text pages keep using Astryx components.

## Proof it works

- **Unit tests:** topic and level from tags, the `bench` rules, wire-table detection and wire colours.
- **Built site:** script budget, no React on the front page, all text and links present without JavaScript.
- **Browser, by hand at first** *(my call: no browser tests in CI yet)*: every button and part, the tour, filters,
  keyboard, reduced motion, no WebGL, axe, and no sideways scrolling at 360, 390, 768, 1024, 1440 and 1920px.
- **A real phone** before merging the front page, since the mockup was only tried at phone sizes on a Mac: scrolling
  stays smooth and the buzzer sounds right.

## Order

Each step is its own pull request and leaves the site working:

1. The design language (`docs/design-language.md` and its theme), plus this document.
2. Header, footer, topics and `/programs/`.
3. Post pages, except the *Hi, I'm Prince!* box.
4. The content repo adds `pages/home.md`, the five `bench` fields and the `#beside` marks. `pages/home.md` must be there before step 5 is deployed: the build fails without it.
5. The box on post pages, and the `bench` field.
6. The front page, which uses the `bench` claims.

Steps 2, 3, 5 and 6 update the rebuild design (*Content model*, *Navigation*, *Home*, *Look*, *Content folder contract*)
and `docs/design-language.md` where they make them untrue: the guide gains the grey desk, the dark workbench,
the motion rules and the wire colours.

## Left to the builder

File layout, animation timings, camera positions and breakpoints, starting from the mockup's values.
