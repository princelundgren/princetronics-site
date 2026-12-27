import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import PostGrid from '../src/components/site/PostGrid.astro';
import Workbench from '../src/components/site/Workbench.astro';
import type { EntryCard } from '../src/lib/entry-cards';

const arduinoCard: EntryCard = {
  href: '/posts/uno-blink/',
  title: 'Uno blink',
  summary: 'Blink an LED.',
  dateIso: '2025-01-01T00:00:00.000Z',
  dateLabel: 'Jan 2025',
  coverSrc: '/cover.jpg',
  coverWidth: 640,
  coverHeight: 400,
  coverAlt: 'An Arduino Uno',
  isGuide: true,
  hasVideo: false,
  topics: ['arduino'],
};

const piCard: EntryCard = {
  ...arduinoCard,
  href: '/posts/pi-status/',
  title: 'Pi status',
  topics: ['raspberry-pi'],
};

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('PostGrid', () => {
  it('hides the filters when only one topic has posts', async () => {
    const oneTopic = await container.renderToString(PostGrid, { props: { cards: [arduinoCard] } });
    const twoTopics = await container.renderToString(PostGrid, { props: { cards: [arduinoCard, piCard] } });

    expect(oneTopic).not.toContain('data-filters');
    expect(twoTopics).toContain('data-filters');
  });
});

describe('Workbench', () => {
  it('omits the tour when no post claims a part', async () => {
    const html = await container.renderToString(Workbench, {
      props: { greeting: 'Hi, I’m', name: 'Robin!', summary: 'I build small things.', stops: [] },
    });

    expect(html).not.toMatch(/data-rail|data-run|data-stop=/);
  });
});
