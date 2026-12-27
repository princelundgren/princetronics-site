import { describe, expect, it } from 'vitest';
import { topTopics } from '../src/lib/entry-cards';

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
