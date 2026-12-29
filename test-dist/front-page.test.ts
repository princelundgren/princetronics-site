import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scriptSizes } from './script-size';

// Runs against dist/ from the production build that `npm run test:dist` makes first.
const html = () => readFileSync('dist/index.html', 'utf8');
const textOf = (part: string) => part.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const firstStop = () => html().indexOf('data-stop=');
const linkTo = (id: string) => `<a[^>]*href="/posts/${id}/"[^>]*>`;

describe('opening', () => {
  it("greets by name in the one h1, with the home page's summary as the description", () => {
    const headings = html().match(/<h1[^>]*>[\s\S]*?<\/h1>/g) ?? [];

    expect(headings.map(textOf)).toEqual(['Hi, I’m Robin!']);
    expect(html()).toMatch(
      /<meta name="description" content="I solder small gadgets at the kitchen table and write down what worked.">/,
    );
  });

  it('links the newest post by title before the tour, and every post on their own page', () => {
    const opening = html().slice(0, firstStop());

    expect(opening).toMatch(new RegExp(`${linkTo('fpv-drone')}A 3-inch FPV drone</a>`));
    expect(opening).toMatch(/<a[^>]*href="\/posts\/"[^>]*>See all posts<\/a>/);
  });
});

describe('tour', () => {
  const stops = () => html().match(/<section[^>]*data-stop="[^"]*"[\s\S]*?<\/section>/g) ?? [];

  it('has one stop for each claimed part, in the order of the bench', () => {
    const [led = '', radio = ''] = stops();

    expect(stops().map((stop) => stop.match(/data-stop="([^"]*)"/)?.[1])).toEqual(['led', 'radio']);
    expect(textOf(led)).toMatch(/^Arduino Mar 2026 A 3-inch FPV drone A small, quiet/);
    expect(textOf(radio)).toMatch(/^Arduino \/ Beginner Jun 2014 Read 433 MHz remote codes with an Arduino Decode/);
    expect(led).toMatch(new RegExp(`${linkTo('fpv-drone')}\\s*Build it`));
    expect(radio).toMatch(new RegExp(`${linkTo('read-433mhz-codes')}\\s*Build it`));
  });

  it('keeps every part button hidden until the bench runs it', () => {
    const buttons = html().match(/<button[^>]*data-run="[^"]*"[^>]*>/g) ?? [];

    expect(buttons.map((button) => button.match(/data-run="([^"]*)"/)?.[1])).toEqual(['led', 'radio', 'led', 'radio']);
    for (const button of buttons) expect(button).toMatch(/\shidden[\s>=]/);
  });
});

describe('posts', () => {
  const cards = () => html().match(/<article[\s\S]*?<\/article>/g) ?? [];

  it('lists every published post as a card with one link, newest first', () => {
    expect(cards().map((card) => card.match(/href="\/posts\/([^/"]+)\/"/)?.[1])).toEqual([
      'fpv-drone',
      'pin-your-ci-actions',
      'read-433mhz-codes',
    ]);
    for (const card of cards()) expect(card.match(/<a\b/g)).toHaveLength(1);
    expect(textOf(cards()[2]!)).toMatch(/^Arduino \/ Beginner Jun 2014 Read 433 MHz remote codes/);
  });

  it('offers a hidden filter for All and each topic with a post', () => {
    const bar = html().match(/<div[^>]*role="group"[^>]*>[\s\S]*?<\/div>/)?.[0] ?? '';

    expect(bar).toMatch(/^<div[^>]*\shidden[\s>=]/);
    expect([...bar.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map(([, label]) => textOf(label!))).toEqual([
      'All',
      'Arduino',
      'Programs &amp; Technology',
    ]);
  });
});

describe('About me', () => {
  it("shows the portrait and the home page's body", () => {
    const about = html().slice(html().indexOf('id="about"'), html().indexOf('<footer'));

    expect(about).toContain('alt="A drawing of Robin, in round glasses and a green jumper"');
    expect(textOf(about)).toContain('About me Sample About me text for the fixtures.');
  });
});

describe('script', () => {
  it('stays within the budget and loads no React', () => {
    const { initial, total, sources } = scriptSizes('index.html');

    expect(html()).not.toContain('astro-island');
    expect(initial).toBeGreaterThan(0);
    expect(initial).toBeLessThanOrEqual(70 * 1024);
    expect(total).toBeLessThanOrEqual(240 * 1024);
    expect(sources.filter((source) => source.includes('react-dom'))).toEqual([]);
  });

  it('keeps the bundled libraries’ licence notices', () => {
    const scripts = readdirSync('dist/_astro')
      .filter((file) => file.endsWith('.js'))
      .map((file) => readFileSync(join('dist/_astro', file), 'utf8'))
      .join('\n');

    expect(scripts).toMatch(/Three\.js Authors/);
    expect(scripts).toMatch(/GreenSock/);
    expect(scripts).toMatch(/@license React/);
  });
});
