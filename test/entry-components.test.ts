import type { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import EntryDemo from '../src/components/EntryDemo.astro';
import PartsList from '../src/components/PartsList.astro';
import { partsTally } from '../src/components/astryx/AstryxPartsList';
import { createReactContainer } from './astro-container';

let container: AstroContainer;

beforeAll(async () => {
  container = await createReactContainer();
});

describe('PartsList', () => {
  const render = (parts: object[], tools: string[] = []) =>
    container.renderToString(PartsList, { props: { parts, tools } });

  it('renders one interactive checkbox item per part with its quantity', async () => {
    const html = await render([
      { name: 'Arduino Uno', quantity: 1 },
      { name: 'Jumper wires', quantity: 3 },
    ]);

    expect(html.match(/type="checkbox"/g)).toHaveLength(2);
    expect(html).toContain('Jumper wires');
    expect(html).toContain('×3');
  });

  it('counts the ticked parts under one What you’ll need heading', async () => {
    const html = await render([
      { name: 'Arduino Uno', quantity: 1 },
      { name: 'Jumper wires', quantity: 3 },
    ]);

    expect(html.match(/<h2[^>]*>What you’ll need<\/h2>/g)).toHaveLength(1);
    expect(html.replaceAll('<!-- -->', '')).toContain('0 of 2');
  });

  it('says Ready to build! once every part is ticked', () => {
    expect(partsTally(1, 2)).toBe('1 of 2');
    expect(partsTally(2, 2)).toBe('Ready to build!');
  });

  it('shows a price when one is given', async () => {
    expect(await render([{ name: 'Arduino Uno', quantity: 1, price: '~250 SEK' }])).toContain('~250 SEK');
  });

  it('links an https shop cleanly alongside the part', async () => {
    const html = await render([{ name: 'Uno', quantity: 1, whereToBuy: 'https://store.arduino.cc/uno' }]);
    expect(html).toContain('Uno');
    expect(html).toMatch(/<a[^>]*href="https:\/\/store\.arduino\.cc\/uno"[^>]*>[\s\S]*?where to buy[\s\S]*?<\/a>/);
  });

  it('shows plain text and a javascript: URL as text, never as a link', async () => {
    const html = await render([
      { name: 'Wires', quantity: 1, whereToBuy: 'Any electronics retailer' },
      { name: 'Trap', quantity: 1, whereToBuy: 'javascript:alert(1)' },
    ]);

    expect(html).toContain('Any electronics retailer');
    expect(html).toContain('javascript:alert(1)');
    expect(html).not.toContain('href');
  });

  it('lists the tools as tokens when there are any', async () => {
    const withTools = await render([{ name: 'Uno', quantity: 1 }], ['USB cable', 'A computer']);
    expect(withTools).toContain('Tools');
    expect(withTools).toContain('USB cable');
    expect(withTools).toContain('A computer');

    const withoutTools = await render([{ name: 'Uno', quantity: 1 }]);
    expect(withoutTools).not.toContain('>Tools<');
  });
});

describe('EntryDemo', () => {
  const cover = { src: '/cover.jpg', width: 1200, height: 800, format: 'jpg' as const };

  it('embeds an in-page youtube-nocookie player with no outbound YouTube link', async () => {
    const html = await container.renderToString(EntryDemo, {
      props: { cover, coverAlt: 'The board', video: 'https://www.youtube.com/watch?v=abc123XYZ' },
    });

    expect(html).toContain('<iframe');
    expect(html).toContain('src="https://www.youtube-nocookie.com/embed/abc123XYZ"');
    expect(html).toContain('title="The board"');
    expect(html).not.toMatch(/<a[\s>]/);
  });

  it('shows the cover alone without a video', async () => {
    const html = await container.renderToString(EntryDemo, { props: { cover, coverAlt: 'The board' } });

    expect(html).toContain('alt="The board"');
    expect(html).not.toContain('<iframe');
    expect(html).not.toMatch(/<a[\s>]/);
  });

  it('falls back to the cover photo when video is not a valid YouTube watch URL', async () => {
    const html = await container.renderToString(EntryDemo, {
      props: { cover, coverAlt: 'The board', video: 'javascript:alert(1)' },
    });

    expect(html).toContain('alt="The board"');
    expect(html).not.toContain('<iframe');
    expect(html).not.toMatch(/<a[\s>]/);
  });
});
