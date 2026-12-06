import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/lib/contrast';

// Runs against dist/ from the production build that `npm run test:dist` makes first.
const page = (path: string) => readFileSync(`dist/${path}`, 'utf8');

describe('project and article pages', () => {
  it('renders a guide in the page order: start, intro, parts, steps, tags, Suggest a fix', () => {
    const html = page('projects/read-433mhz-codes/index.html');
    const order = [
      '<h1',
      'data-entry-summary="true"',
      'data-entry-demo="true"',
      'data-entry-date="true"',
      'what the remote sends',
      'data-parts-list="true"',
      'id="wire-the-receiver"',
      'data-entry-tags="true"',
      'issues/new?template=content-fix.yml',
    ].map((marker) => html.indexOf(marker));

    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('has none of the removed blocks and embeds project videos in-page', () => {
    const guideHtml = page('projects/read-433mhz-codes/index.html');
    const articleHtml = page('articles/pin-your-ci-actions/index.html');
    for (const html of [guideHtml, articleHtml]) {
      for (const removed of ['aria-label="On this page"', 'class="why-how-result"', '← Projects', '← Articles']) {
        expect(html, removed).not.toContain(removed);
      }
    }
    expect(guideHtml).toContain('src="https://www.youtube-nocookie.com/embed/example0001"');
    expect(guideHtml).not.toContain('Watch the video on YouTube');
    expect(guideHtml).not.toContain('Parts &amp; tools');
    expect(guideHtml).not.toContain('href="#what-youll-need"');
    expect(articleHtml).not.toContain('<iframe');
  });

  it('colours every token of a code block at 4.5:1 or more on its background', () => {
    for (const path of ['projects/read-433mhz-codes/index.html', 'articles/pin-your-ci-actions/index.html']) {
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

  it('shows an article without a demo', () => {
    expect(page('articles/pin-your-ci-actions/index.html')).not.toContain('data-entry-demo="true"');
  });

  it("links an entry's tags to their /tag/ pages", () => {
    const tags = page('projects/fpv-drone/index.html').match(/data-entry-tags="true"[\s\S]*?Suggest a fix/)?.[0] ?? '';
    expect(tags).toContain('href="/tag/arduino/"');
    expect(tags).toContain('href="/tag/drones/"');
  });

  it('shows the publish month and the updated year as one date', () => {
    expect(page('projects/read-433mhz-codes/index.html')).toMatch(
      /data-entry-date="true"[^>]*><time[^>]*>Jun 2014<\/time>, updated 2026<\/p>/,
    );
  });

  it('shows old comments under the entry they belong to, and only there', () => {
    expect(page('projects/read-433mhz-codes/index.html')).toContain('id="comment-101"');
    expect(page('projects/fpv-drone/index.html')).not.toContain('Earlier discussion');
  });

  it('links a project to its source code and its related articles', () => {
    const links = page('projects/fpv-drone/index.html').match(/data-entry-links="true"[\s\S]*?data-entry-tags="true"/)?.[0] ?? '';

    expect(links).toContain('href="https://github.com/example/fpv-drone-config"');
    expect(links).toContain('href="/articles/pin-your-ci-actions/"');
  });

  it('renders a showcase project without a parts list', () => {
    expect(page('projects/fpv-drone/index.html')).not.toContain('data-parts-list="true"');
  });

  it('renders the article', () => {
    expect(existsSync('dist/articles/pin-your-ci-actions/index.html')).toBe(true);
  });

  it('builds no page for a draft', () => {
    expect(existsSync('dist/projects/draft-robot/index.html')).toBe(false);
  });

  it('applies Astryx typography to rendered Markdown pages and articles', () => {
    for (const path of ['about/index.html', 'articles/pin-your-ci-actions/index.html']) {
      const html = page(path);
      expect(html, path).not.toMatch(/<p>/);
      expect(html, path).toContain('astryx-text');
    }
  });

  it('hydrates Astryx entry islands with client:idle (not client:visible) and omits the Inspect photo button', () => {
    const html = page('projects/read-433mhz-codes/index.html');
    for (const exp of ['AstryxPartsList', 'AstryxEarlierDiscussion', 'AstryxPageLightbox']) {
      const island = html.match(new RegExp(`<astro-island\\b[^>]*component-export="${exp}"[^>]*>`));
      expect(island?.[0], exp).toContain('client="idle"');
    }
    expect(html).not.toContain('component-export="AstryxEntryDemo"');
    expect(html).not.toContain('Inspect photo');
  });
});
