import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/lib/contrast';

// Runs against dist/ from the production build that `npm run test:dist` makes first.
const page = (path: string) => readFileSync(`dist/${path}`, 'utf8');

describe('post pages', () => {
  it('renders a guide in the page order: date, title, demo, intro, parts, steps, tags, more posts', () => {
    const html = page('posts/read-433mhz-codes/index.html');
    const order = [
      'data-entry-date="true"',
      '<h1',
      'data-entry-summary="true"',
      'data-entry-demo="true"',
      'what the remote sends',
      'data-parts-list="true"',
      'id="wire-the-receiver"',
      'data-entry-tags="true"',
      'issues/new?template=content-fix.yml',
      'data-more-posts="true"',
    ].map((marker) => html.indexOf(marker));

    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('marks the pin table for wires and keeps it a real table', () => {
    const table = page('posts/read-433mhz-codes/index.html').match(/<table[^>]*>[\s\S]*?<\/table>/)?.[0] ?? '';

    expect(table).toMatch(/^<table[^>]*data-wiring="true"/);
    expect(table).toMatch(/<th[\s>][\s\S]*Arduino Pin/);
    expect(table).toMatch(/<td[\s>][\s\S]*GND/);
    expect(table).toContain('--wire:var(--site-wire-red)');
  });

  it('loads the scroll animation library on posts and the front page only', () => {
    const scripts = (path: string): string =>
      [...page(path).matchAll(/<script[^>]*src="\/([^"]+)"/g)].map(([, src]) => page(src!)).join('');
    const inline = (path: string) => [...page(path).matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].join('');

    for (const path of ['posts/fpv-drone/index.html', 'index.html']) {
      expect(scripts(path) + inline(path), path).toContain('ScrollTrigger');
    }
    expect(scripts('about/index.html') + inline('about/index.html')).not.toContain('ScrollTrigger');
  });

  it('keeps the #beside mark at the end of a photo address, which the float depends on', () => {
    expect(page('posts/read-433mhz-codes/index.html')).toMatch(/<img[^>]*src="[^"]*receiver\.jpg#beside"/);
  });

  it('has none of the removed blocks and embeds post videos in-page', () => {
    const guideHtml = page('posts/read-433mhz-codes/index.html');
    const plainHtml = page('posts/pin-your-ci-actions/index.html');
    for (const html of [guideHtml, plainHtml]) {
      for (const removed of ['aria-label="On this page"', 'class="why-how-result"', '← Posts', '← Projects', '← Articles']) {
        expect(html, removed).not.toContain(removed);
      }
    }
    expect(guideHtml).toContain('src="https://www.youtube-nocookie.com/embed/example0001"');
    expect(guideHtml).not.toContain('Watch the video on YouTube');
    expect(guideHtml).not.toContain('Parts &amp; tools');
    expect(guideHtml).not.toContain('href="#what-youll-need"');
    expect(plainHtml).not.toContain('<iframe');
  });

  it('colours every token of a code block at 4.5:1 or more on its background', () => {
    for (const path of ['posts/read-433mhz-codes/index.html', 'posts/pin-your-ci-actions/index.html']) {
      const block = page(path).match(/<pre[^>]*background-color:[\s\S]*?<\/pre>/)?.[0] ?? '';
      const background = block.match(/background-color:(#[0-9a-f]{6})/i)?.[1] ?? '';
      const colours = new Set([...block.matchAll(/(?<!-)color:(#[0-9a-f]{6})/gi)].map(([, colour]) => colour));

      expect(colours.size, path).toBeGreaterThan(1);
      expect(block, path).toContain('<code data-block="true">');
      expect(block, path).not.toContain('astryx-code');
      for (const colour of colours) {
        expect(contrastRatio(colour, background), `${path} ${colour}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('renders a cover demo on every post', () => {
    expect(page('posts/pin-your-ci-actions/index.html')).toContain('data-entry-demo="true"');
  });

  it("links an entry's tags to their /tag/ pages", () => {
    const tags = page('posts/fpv-drone/index.html').match(/data-entry-tags="true"[\s\S]*?Suggest a fix/)?.[0] ?? '';
    expect(tags).toContain('href="/tag/arduino/"');
    expect(tags).toContain('href="/tag/drones/"');
  });

  it('shows the publish month and the updated year as one date', () => {
    expect(page('posts/read-433mhz-codes/index.html')).toMatch(
      /data-entry-date="true"[^>]*><time[^>]*>Jun 2014<\/time>, updated 2026<\/p>/,
    );
  });

  it('shows old comments under the entry they belong to, and only there', () => {
    expect(page('posts/read-433mhz-codes/index.html')).toContain('id="comment-101"');
    expect(page('posts/fpv-drone/index.html')).not.toContain('Earlier discussion');
  });

  it('links a post to its source code under the demo', () => {
    const top = page('posts/fpv-drone/index.html').match(/data-entry-demo="true"[\s\S]*?data-entry-tags="true"/)?.[0] ?? '';

    expect(top).toContain('href="https://github.com/example/fpv-drone-config"');
  });

  it('lists other posts as plain links, the chosen related post first', () => {
    const more = page('posts/fpv-drone/index.html').match(/data-more-posts="true"[\s\S]*?<\/section>/)?.[0] ?? '';
    const links = [...more.matchAll(/<a[^>]*href="([^"]*)"/g)].map(([, href]) => href);

    expect(links).toEqual(['/posts/pin-your-ci-actions/', '/posts/read-433mhz-codes/']);
    expect(page('posts/fpv-drone/index.html')).not.toContain('astryx-clickable-card');
  });

  it('keeps each thumbnail inside its post link, where the lightbox leaves it alone', () => {
    const more = page('posts/fpv-drone/index.html').match(/data-more-posts="true"[\s\S]*?<\/section>/)?.[0] ?? '';

    expect(more.match(/<a[^>]*>\s*<img/g)).toHaveLength(2);
  });

  it('closes every sidebar with the greeting, name, summary and portrait from pages/home.md, linked to About', () => {
    // A guide, a post with others and no guide, and a post with no others.
    for (const slug of ['read-433mhz-codes', 'fpv-drone', 'pin-your-ci-actions']) {
      const html = page(`posts/${slug}/index.html`);
      const box = html.match(/<section[^>]*data-hello="true"[\s\S]*?<\/section>/)?.[0] ?? '';

      expect(box.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '), slug).toContain(
        'Hi, I’m Robin! I solder small gadgets at the kitchen table and write down what worked.',
      );
      expect(box, slug).toMatch(/<a[^>]*href="\/about\/"[^>]*>\s*<img/);
      expect(html.indexOf('data-hello="true"'), slug).toBeGreaterThan(html.indexOf('data-more-posts="true"'));
    }
    expect(page('posts/pin-your-ci-actions/index.html')).not.toContain('data-more-posts="true"');
  });

  it('heads the parts list once with What you’ll need', () => {
    const html = page('posts/read-433mhz-codes/index.html');

    expect(html.match(/<h2[^>]*>What you’ll need<\/h2>/g)).toHaveLength(1);
  });

  it('names the topic above the title, and the level when a tag gives one', () => {
    const strip = (path: string) =>
      (page(path).match(/data-entry-topic="true"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '').replace(/<[^>]*>/g, '').trim();

    expect(strip('posts/read-433mhz-codes/index.html')).toBe('Arduino / Beginner');
    expect(strip('posts/fpv-drone/index.html')).toBe('Arduino');
  });

  it('renders a non-guide post without a parts list or its column cell', () => {
    const html = page('posts/fpv-drone/index.html');

    expect(html).not.toContain('data-parts-list="true"');
    expect(html).not.toMatch(/class="parts[" ]/);
  });

  it('renders posts without a guide or area', () => {
    expect(existsSync('dist/posts/pin-your-ci-actions/index.html')).toBe(true);
  });

  it('builds no page for a draft', () => {
    expect(existsSync('dist/posts/draft-robot/index.html')).toBe(false);
  });

  it('applies Astryx typography to rendered Markdown pages and posts', () => {
    for (const path of ['about/index.html', 'posts/pin-your-ci-actions/index.html']) {
      const html = page(path);
      expect(html, path).not.toMatch(/<p>/);
      expect(html, path).toContain('astryx-text');
    }
  });

  it('hydrates Astryx entry islands with client:idle (not client:visible) and omits the Inspect photo button', () => {
    const html = page('posts/read-433mhz-codes/index.html');
    for (const exp of ['AstryxPartsList', 'AstryxEarlierDiscussion', 'AstryxPageLightbox']) {
      const island = html.match(new RegExp(`<astro-island\\b[^>]*component-export="${exp}"[^>]*>`));
      expect(island?.[0], exp).toContain('client="idle"');
    }
    expect(html).not.toContain('component-export="AstryxEntryDemo"');
    expect(html).not.toContain('Inspect photo');
  });
});
