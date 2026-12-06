import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AstryxEntryCardProps } from '../src/components/astryx/AstryxEntryCard';
import { AstryxHomePage } from '../src/components/astryx/AstryxHomePage';
import { filterHomeEntries, topTopics } from '../src/lib/entry-cards';

const makeCard = (overrides: Partial<AstryxEntryCardProps> & { href: string; title: string }): AstryxEntryCardProps => ({
  summary: 'Summary text.',
  section: 'projects',
  dateIso: '2026-03-01T00:00:00.000Z',
  dateLabel: 'Mar 2026',
  coverSrc: '/cover.webp',
  coverWidth: 640,
  coverHeight: 400,
  coverAlt: 'Cover',
  isGuide: false,
  hasVideo: false,
  ...overrides,
});

describe('topTopics', () => {
  it('deduplicates tags case-insensitively and sorts by count descending then alphabetically', () => {
    const topics = topTopics([
      { data: { tags: ['Arduino', 'Raspberry Pi'] } },
      { data: { tags: ['arduino', 'CI', 'Electronics'] } },
      { data: { tags: ['CI'] } },
    ]);

    expect(topics).toEqual([
      { label: 'Arduino', href: '/tag/arduino/', count: 2 },
      { label: 'CI', href: '/tag/ci/', count: 2 },
      { label: 'Electronics', href: '/tag/electronics/', count: 1 },
      { label: 'Raspberry Pi', href: '/tag/raspberry-pi/', count: 1 },
    ]);
  });
});

describe('filterHomeEntries', () => {
  const cards = [
    makeCard({ href: '/projects/spotlight/', title: 'Spotlight', section: 'projects', isGuide: true }),
    makeCard({ href: '/articles/ci/', title: 'CI', section: 'articles' }),
    makeCard({ href: '/projects/radio/', title: 'Radio', section: 'projects', isGuide: false }),
  ];

  it('omits the hero spotlight in the default all view and includes matching entries in filtered views', () => {
    expect(filterHomeEntries(cards, 'all').map((c) => c.title)).toEqual(['CI', 'Radio']);
    expect(filterHomeEntries(cards, 'projects').map((c) => c.title)).toEqual(['Spotlight', 'Radio']);
    expect(filterHomeEntries(cards, 'guides').map((c) => c.title)).toEqual(['Spotlight']);
    expect(filterHomeEntries(cards, 'articles').map((c) => c.title)).toEqual(['CI']);
  });
});

describe('AstryxHomePage', () => {
  it('renders the video demos carousel for 6+ entries and uses h3 for cards under h2 sections', () => {
    const cards = Array.from({ length: 6 }, (_, i) =>
      makeCard({
        href: `/projects/build-${i}/`,
        title: `Build ${i}`,
        section: i === 5 ? 'articles' : 'projects',
        isGuide: i === 1,
        hasVideo: i < 3,
      }),
    );

    const html = renderToStaticMarkup(
      createElement(AstryxHomePage, {
        summary: 'Maker and software projects.',
        entries: cards,
        topics: [{ label: 'Arduino', href: '/tag/arduino/', count: 3 }],
      }),
    );

    expect(html).toContain('aria-label="Video demo projects"');
    expect(html).toMatch(/<h2[^>]*>Build 0<\/h2>/);
    expect(html).toMatch(/<h3[^>]*>Build 1<\/h3>/);
    expect(html).not.toContain('astryx-badge');
  });

  it('omits the Explore section when there is only one entry and hides empty filter tabs', () => {
    const single = [makeCard({ href: '/projects/only/', title: 'Only project', section: 'projects' })];
    const html = renderToStaticMarkup(
      createElement(AstryxHomePage, { summary: 'Intro.', entries: single, topics: [] }),
    );
    expect(html).not.toContain('Explore projects');

    const projectsOnly = [
      makeCard({ href: '/projects/a/', title: 'A', section: 'projects' }),
      makeCard({ href: '/projects/b/', title: 'B', section: 'projects' }),
    ];
    const htmlProjects = renderToStaticMarkup(
      createElement(AstryxHomePage, { summary: 'Intro.', entries: projectsOnly, topics: [] }),
    );
    expect(htmlProjects).toContain('Explore projects');
    const filterGroup = htmlProjects.match(/aria-label="Filter entries"[\s\S]*?<\/div><\/div>/)?.[0] ?? '';
    expect(filterGroup).toContain('Projects');
    expect(filterGroup).not.toContain('Articles');
    expect(filterGroup).not.toContain('Guides');
  });
});
