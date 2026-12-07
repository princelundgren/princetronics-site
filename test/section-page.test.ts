import { describe, expect, it } from 'vitest';
import type { AstryxEntryCardProps } from '../src/components/astryx/AstryxEntryCard';
import { filterSectionEntries } from '../src/lib/entry-cards';

const sampleEntries: AstryxEntryCardProps[] = [
  {
    href: '/projects/fpv-drone/',
    title: 'A 3-inch FPV drone',
    summary: 'A small, quiet quadcopter build.',
    section: 'projects',
    dateIso: '2026-03-01T00:00:00.000Z',
    dateLabel: 'Mar 2026',
    coverSrc: '/cover1.webp',
    coverWidth: 640,
    coverHeight: 400,
    coverAlt: 'Drone',
    isGuide: false,
    hasVideo: true,
  },
  {
    href: '/projects/read-433mhz-codes/',
    title: 'Read 433 MHz codes',
    summary: 'Decode wireless remote signals with Arduino.',
    section: 'projects',
    dateIso: '2026-01-01T00:00:00.000Z',
    dateLabel: 'Jan 2026',
    coverSrc: '/cover2.webp',
    coverWidth: 640,
    coverHeight: 400,
    coverAlt: 'Receiver',
    isGuide: true,
    hasVideo: true,
  },
  {
    href: '/articles/pin-your-ci-actions/',
    title: 'Pin your CI actions',
    summary: 'Why full commit SHAs beat moving tags.',
    section: 'articles',
    dateIso: '2026-02-01T00:00:00.000Z',
    dateLabel: 'Feb 2026',
    coverSrc: '/cover3.webp',
    coverWidth: 640,
    coverHeight: 400,
    coverAlt: 'CI',
    isGuide: false,
    hasVideo: false,
  },
];

describe('filterSectionEntries', () => {
  it('filters by segment kind', () => {
    expect(filterSectionEntries(sampleEntries, 'all', '')).toHaveLength(3);
    expect(filterSectionEntries(sampleEntries, 'guides', '').map((e) => e.href)).toEqual([
      '/projects/read-433mhz-codes/',
    ]);
    expect(filterSectionEntries(sampleEntries, 'video', '').map((e) => e.href)).toEqual([
      '/projects/fpv-drone/',
      '/projects/read-433mhz-codes/',
    ]);
    expect(filterSectionEntries(sampleEntries, 'projects', '').map((e) => e.href)).toEqual([
      '/projects/fpv-drone/',
      '/projects/read-433mhz-codes/',
    ]);
    expect(filterSectionEntries(sampleEntries, 'articles', '').map((e) => e.href)).toEqual([
      '/articles/pin-your-ci-actions/',
    ]);
  });

  it('filters case-insensitively by title or summary combined with segment', () => {
    expect(filterSectionEntries(sampleEntries, 'all', '  ARDUINO ').map((e) => e.href)).toEqual([
      '/projects/read-433mhz-codes/',
    ]);
    expect(filterSectionEntries(sampleEntries, 'articles', 'arduino')).toEqual([]);
    expect(filterSectionEntries(sampleEntries, 'all', 'quadcopter').map((e) => e.href)).toEqual([
      '/projects/fpv-drone/',
    ]);
    expect(filterSectionEntries(sampleEntries, 'all', '433 mhz').map((e) => e.href)).toEqual([
      '/projects/read-433mhz-codes/',
    ]);
  });
});
