import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Runs against dist/ from the production build that `npm run test:dist` makes first.
const page = (path: string) => readFileSync(`dist/${path}`, 'utf8');
const linkedEntries = (html: string) => [...html.matchAll(/href="\/posts\/([^/"]+)\/"/g)].map(([, id]) => id);

const cardsIn = (html: string) => html.match(/<article data-entry-card="true"[\s\S]*?<\/article>/g) ?? [];
const textOf = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

describe('home page', () => {
  it("opens with the site's name and the About page's summary", () => {
    const html = page('index.html');
    const h1Index = html.indexOf('>PrinceTronics</h1>');
    const summaryIndex = html.indexOf('Who writes this site and why.', h1Index);

    expect(h1Index).toBeGreaterThan(-1);
    expect(summaryIndex).toBeGreaterThan(h1Index);
  });

  it('shows each card as cover, date, title, then summary', () => {
    const [drone = '', ciPost = ''] = cardsIn(page('index.html'));

    expect(drone.indexOf('<img')).toBeGreaterThan(-1);
    expect(drone.indexOf('<img')).toBeLessThan(drone.indexOf('Mar 2026'));
    expect(textOf(drone)).toMatch(/Mar 2026\s+A 3-inch FPV drone\s+A small, quiet/);
    expect(textOf(ciPost)).toMatch(/Feb 2026\s+Pin your CI actions to commit SHAs\s+A tag can move under you/);
  });

  it('makes each card a single ClickableCard link', () => {
    for (const card of cardsIn(page('index.html'))) {
      expect(card.match(/<a\b/g)).toHaveLength(1);
      expect(card).toContain('astryx-clickable-card');
    }
  });

  it('renders filter controls, topic links, and the follow RSS callout on the home page', () => {
    const html = page('index.html');
    const followIndex = html.indexOf('Follow along');
    expect(html).toContain('aria-label="Filter entries"');
    expect(html).toContain('href="/tag/arduino/"');
    expect(followIndex).toBeGreaterThan(-1);
    expect(html.indexOf('href="/rss.xml"', followIndex)).toBeGreaterThan(followIndex);
    expect(html.indexOf('href="/follow/"', followIndex)).toBeGreaterThan(followIndex);
    expect(html).toContain('Dark mode');
  });

  it('lists every published post, newest first, without drafts', () => {
    expect(linkedEntries(page('index.html'))).toEqual(['fpv-drone', 'pin-your-ci-actions', 'read-433mhz-codes']);
  });

  it('links Learning in the navigation when the learning list has entries', () => {
    expect(page('index.html').match(/<nav[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0]).toContain('href="/learning/"');
  });
});

describe('posts page', () => {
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
    expect(html).not.toContain('href="/tag/arduino/"');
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
