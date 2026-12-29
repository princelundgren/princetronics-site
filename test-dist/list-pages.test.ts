import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Runs against dist/ from the production build that `npm run test:dist` makes first.
const page = (path: string) => readFileSync(`dist/${path}`, 'utf8');
const linkedEntries = (html: string) => [...html.matchAll(/href="\/posts\/([^/"]+)\/"/g)].map(([, id]) => id);

// The header's menu links topics on every page, so what a page itself links is read from here.
const mainContent = (html: string) => html.slice(html.indexOf('role="main"'), html.indexOf('<footer'));

describe('menu', () => {
  it.each([
    ['tag/arduino/index.html', '/tag/arduino/', 'page'],
    ['programs/index.html', '/programs/', 'page'],
    ['learning/index.html', '/learning/', 'page'],
    ['about/index.html', '/about/', 'page'],
    ['posts/read-433mhz-codes/index.html', '/tag/arduino/', 'true'],
    ['posts/pin-your-ci-actions/index.html', '/programs/', 'true'],
  ])('on %s marks only %s, as "%s"', (path, href, current) => {
    const nav = page(path).match(/<nav[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0] ?? '';
    const marked = nav.match(/<a[^>]*aria-current[^>]*>/g) ?? [];

    expect(marked).toHaveLength(1);
    expect(marked[0]).toContain(`href="${href}"`);
    expect(marked[0]).toContain(`aria-current="${current}"`);
  });

  it.each(['index.html', 'posts/index.html', 'follow/index.html'])('marks nothing on %s', (path) => {
    expect(page(path)).not.toContain('aria-current');
  });
});

describe('home page', () => {
  it('links Learning in the navigation when the learning list has entries, and keeps the light/dark switch', () => {
    const html = page('index.html');

    expect(html.match(/<nav[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0]).toContain('href="/learning/"');
    expect(html).toContain('Dark mode');
  });
});

describe('posts page', () => {
  it('shows each card as one link, with cover, date, title, then summary', () => {
    const cards = page('posts/index.html').match(/<article data-entry-card="true"[\s\S]*?<\/article>/g) ?? [];

    expect(cards).toHaveLength(3);
    for (const card of cards) expect(card.match(/<a\b/g)).toHaveLength(1);
    expect(cards[0]).toMatch(/<img[\s\S]*Mar 2026[\s\S]*A 3-inch FPV drone<[\s\S]*A small, quiet/);
  });

  it('lists every published post, newest first', () => {
    expect(linkedEntries(page('posts/index.html'))).toEqual(['fpv-drone', 'pin-your-ci-actions', 'read-433mhz-codes']);
  });

  it('hydrates AstryxSectionPage with client:idle and renders search and filter controls', () => {
    const postsHtml = page('posts/index.html');
    const postsIsland = postsHtml.match(/<astro-island\b[^>]*component-export="AstryxSectionPage"[^>]*>/);
    expect(postsIsland?.[0]).toContain('client="idle"');
    expect(postsHtml).toContain('aria-label="Filter entries"');
    expect(postsHtml).toContain('type="search"');

    const singleTagHtml = page('tag/ci/index.html');
    const singleTagIsland = singleTagHtml.match(/<astro-island\b[^>]*component-export="AstryxSectionPage"[^>]*>/);
    expect(singleTagIsland?.[0]).toContain('client="idle"');
    expect(singleTagHtml).not.toContain('aria-label="Filter entries"');
    expect(singleTagHtml).not.toContain('type="search"');
  });
});

describe('tag pages', () => {
  it('builds one page for a tag spelled two ways, listing its published entries only', () => {
    expect(readdirSync('dist/tag').filter((tag) => tag.toLowerCase() === 'arduino')).toEqual(['arduino']);
    expect(linkedEntries(page('tag/arduino/index.html'))).toEqual(['fpv-drone', 'read-433mhz-codes']);
  });

  it('builds no page for a tag only a draft uses', () => {
    expect(existsSync('dist/tag/robots')).toBe(false);
  });

  it('hydrates AstryxSectionPage with client:idle and excludes the current tag from related topics', () => {
    const html = page('tag/arduino/index.html');
    const island = html.match(/<astro-island\b[^>]*component-export="AstryxSectionPage"[^>]*>/);
    expect(island?.[0]).toContain('client="idle"');
    const content = mainContent(html);
    expect(content).toContain('href="/tag/');
    expect(content).not.toContain('href="/tag/arduino/"');
  });
});

describe('programs page', () => {
  it('lists only the published posts that are about neither board, as a section page', () => {
    const html = page('programs/index.html');

    expect(html).toMatch(/<astro-island\b[^>]*component-export="AstryxSectionPage"/);
    expect(linkedEntries(html)).toEqual(['pin-your-ci-actions']);
  });
});

describe('learning page', () => {
  it('groups the learning list by topic', () => {
    const html = page('learning/index.html');

    expect(html).toMatch(/<h2[^>]*>Electronics<\/h2>[\s\S]*Getting started with Arduino/);
    expect(html).toMatch(/<h2[^>]*>Web<\/h2>[\s\S]*Astro/);
  });
});
