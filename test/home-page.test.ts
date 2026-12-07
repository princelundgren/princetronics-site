import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AstryxEntryCardProps } from '../src/components/astryx/AstryxEntryCard';
import { AstryxHomePage } from '../src/components/astryx/AstryxHomePage';
import { filterHomeEntries, topTopics } from '../src/lib/entry-cards';

const makeCard = (overrides: Partial<AstryxEntryCardProps> & { href: string; title: string }): AstryxEntryCardProps => ({
  summary: 'Summary text.',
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
    makeCard({ href: '/posts/spotlight/', title: 'Spotlight', isGuide: true }),
    makeCard({ href: '/posts/ci/', title: 'CI' }),
    makeCard({ href: '/posts/radio/', title: 'Radio', isGuide: false }),
  ];

  it('omits the hero spotlight in the default all view and includes matching entries in filtered views', () => {
    expect(filterHomeEntries(cards, 'all').map((c) => c.title)).toEqual(['CI', 'Radio']);
    expect(filterHomeEntries(cards, 'guides').map((c) => c.title)).toEqual(['Spotlight']);
  });
});

describe('AstryxHomePage', () => {
  it('renders the video demos carousel for 6+ entries and uses h3 for cards under h2 sections', () => {
    const cards = Array.from({ length: 6 }, (_, i) =>
      makeCard({
        href: `/posts/build-${i}/`,
        title: `Build ${i}`,
        isGuide: i === 1,
        hasVideo: i < 3,
      }),
    );

    const html = renderToStaticMarkup(
      createElement(AstryxHomePage, {
        summary: 'Maker and software posts.',
        entries: cards,
        topics: [{ label: 'Arduino', href: '/tag/arduino/', count: 3 }],
      }),
    );

    expect(html).toContain('aria-label="Video demo posts"');
    expect(html).toMatch(/<h2[^>]*>Build 0<\/h2>/);
    expect(html).toMatch(/<h3[^>]*>Build 1<\/h3>/);
    expect(html).not.toContain('astryx-badge');
  });

  it('omits the Explore section when there is only one entry and hides redundant filter controls', () => {
    const single = [makeCard({ href: '/posts/only/', title: 'Only post' })];
    const html = renderToStaticMarkup(
      createElement(AstryxHomePage, { summary: 'Intro.', entries: single, topics: [] }),
    );
    expect(html).not.toContain('Explore posts');

    const nonGuidesOnly = [
      makeCard({ href: '/posts/a/', title: 'A' }),
      makeCard({ href: '/posts/b/', title: 'B' }),
    ];
    const htmlNoGuides = renderToStaticMarkup(
      createElement(AstryxHomePage, { summary: 'Intro.', entries: nonGuidesOnly, topics: [] }),
    );
    expect(htmlNoGuides).toContain('Explore posts');
    expect(htmlNoGuides).not.toContain('aria-label="Filter entries"');
  });
});
