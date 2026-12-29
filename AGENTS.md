# princetronics-site

The Astro platform for www.princetronics.com. It renders the site from a content folder that lives in a separate,
private repository; this repo holds only code and invented sample content in `fixtures/content`.

## This repository is public

Everything here, including commit messages, PR and issue text, is public. Never add:

- account IDs, secrets, DNS details or redirect data
- real site content, drafts, or comment data
- anything about the maintainer's private repositories or infrastructure

Fixtures are invented sample content.

## Content folder

`CONTENT_DIR` names the content folder (default `fixtures/content`), resolved against the working directory. Its
layout is the contract between the two repos: see *Content folder contract* in the design spec's *Repositories,
preview and deploy*. Its `public/` folder is served from the site root.

```sh
CONTENT_DIR=../path/to/content npm run dev
```

## Commands

- `npm run dev`: local preview; drafts are visible here and never in a production build
- `npm test`: unit and component tests (`test/`)
- `npm run test:dist`: builds, then tests the built site (`test-dist/`)
- `npm run check`: `astro check`
- `npm run theme:build`: regenerate the theme's CSS, JavaScript and types after editing
  `src/themes/princetronics/princetronicsTheme.ts`; commit the result
- `npm run theme:check`: fails when those files don't match the theme
- `npm run astryx -- doctor --built .`: verify Astryx theme, props, and stylesheet hygiene against the built site
- `npx vitest run test/<file>.test.ts`: one test file
- `npm run url-check -- --inventory <file> --dist dist --function edge-dist/viewer-request.js`: every inventory URL
  (`[{ url, gone? }]`) must end in 200, or 410 when `gone`, within two redirects; `--live [--connect-to <host>]`
  instead sends real requests through curl, one every 400 ms

Stop `astro dev` (`npx astro dev stop`) before a build: the build regenerates `.astro/`, which the dev server reads,
and a build against another content folder leaves a running dev server failing to render entries.

## Infrastructure (`infra/`)

A CDK app with its own package (`cd infra && npm ci`). Synth reads the viewer-request function from
`edge-dist/viewer-request.js`, so run `npm run build:edge` at the root first.

- `npm test`, `npx tsc --noEmit`: tests and types
- `npx cdk synth -c workloadAccount=… -c zoneAccount=… -c hostedZoneId=… -c contentRepo=… -c budgetEmail=…`, plus
  optional `oidcProviderArn` and `functionCode`; `infra/lib/inputs.ts` holds each input's form, and CI's `infra`
  job synthesizes with invented values
- Real inputs go only in `infra/cdk.context.json`, which is gitignored
- cdk-nag runs on every synth and fails it on a finding: acknowledge one at its resource with
  `Validations.of(…).acknowledge`, the exact ID synth prints (its `[…]` suffix included, where it has one) and a
  reason

## Conventions

- Lists of posts go through `publishedPosts()` in `src/lib/entries.ts`, never `getCollection` directly, so drafts
  stay out of production pages, tags, RSS and the sitemap.
- Old comments are plain text: never `set:html`, never author links.
- No third-party scripts or cookies, except privacy-enhanced `youtube-nocookie.com` embeds for project demo videos.
  First-party JavaScript, Astro prefetch, and hydrated React/Astryx islands are allowed.
- Colours, type, shapes and wording follow `docs/design-language.md`; change colours, type and shapes in the
  PrinceTronics theme it names, never on one page.
- Components in `src/components/site/` are plain Astro with scoped styles, so the Astryx block's rules against `<div>` and
  raw px don't cover them. Raw colours are still not allowed: use the theme's tokens or `--site-*`.
- The design is `docs/superpowers/specs/2026-11-05-princetronics-rebuild-design.md`; change it with the code it
  describes.
- CI runs on GitHub-hosted runners, actions pinned to full commit SHAs, with a read-only token. The AI review
  (`.github/workflows/ai-review.yml`) is the exception: it calls
  `princelundgren/prince-gemini-pr-review-workflow/.github/workflows/ai-review.yml` at its moving `v1` tag, which
  only that repository's maintainer can move, so each release reaches this repository without a pull request here. It
  reviews the maintainer's events on a ready pull request and skips anyone else's, uses its token to comment on
  pull requests and read its secret over OIDC, and isn't a required check; an agent still needs its summary to merge
  (below).
- Signed commits; changes land through pull requests.
- **An agent merges only its own pull request**, once every check is green and the AI review is read: the summary
  comment whose first line is `## AI review of <sha>` must name the head. With no such summary, stop and leave the
  merge to the maintainer, `princelundgren`. Fix a 🔴 or answer why not; fix or answer a 🟡; fix a 🔵 only in a push
  that also fixes something else, otherwise answer it. Reply in each thread the review opened, then resolve it; a
  thread a person opened gets a reply and stays theirs to resolve. Merge with a merge commit, as one command:
  `gh pr merge <n> --repo princelundgren/princetronics-site --merge --delete-branch --match-head-commit <sha>`

<!-- ASTRYX:START -->
Astryx v0.7.19 · 174 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then tokens (var(--color-*|--spacing-*|--radius-*)). No raw hex/px. No StyleX/Tailwind compiler here — don't use xstyle/utility classes directly. Some templates use StyleX and need a compiler plugin; see `astryx docs styling-overview`.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
