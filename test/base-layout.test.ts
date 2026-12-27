import { beforeAll, describe, expect, it } from 'vitest';
import BaseLayout from '../src/layouts/BaseLayout.astro';
import { createReactContainer } from './astro-container';

describe('BaseLayout', () => {
  let html: string;

  beforeAll(async () => {
    const container = await createReactContainer();
    html = await container.renderToString(BaseLayout, {
      props: {
        title: 'About',
        description: 'Who writes this site.',
        canonicalPath: '/about/',
        menu: [
          { label: 'Arduino', shortLabel: 'Arduino', href: '/tag/arduino/' },
          { label: 'Programs & Technology', shortLabel: 'Programs', href: '/programs/', current: 'true' },
          { label: 'About', shortLabel: 'About', href: '/about/', current: 'page' },
        ],
      },
      slots: { default: '<p>Body</p>' },
    });
  });

  it('renders link-preview metadata', () => {
    expect(html).toContain('<meta property="og:title" content="About"');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image"');
  });

  it('renders an absolute canonical URL on the www host', () => {
    expect(html).toContain('<link rel="canonical" href="https://www.princetronics.com/about/"');
  });

  it('links the RSS feed for feed readers', () => {
    expect(html).toMatch(/<link rel="alternate" type="application\/rss\+xml"[^>]*href="\/rss\.xml"/);
  });

  const mainNav = () => html.match(/<nav[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0] ?? '';
  const links = () => mainNav().match(/<a\s[^>]*>/g) ?? [];

  it('opens the top navigation with a home link named PrinceTronics, before the menu', () => {
    expect(links()[0]).toContain('href="/"');
    expect(mainNav()).toMatch(/<a[^>]*href="\/"[^>]*>\s*<img[^>]*src="[^"]+"[^>]*alt="PrinceTronics"/);
  });

  it('renders the given menu in order, marking the current items, with no Posts link', () => {
    const items = links()
      .slice(1)
      .map((link) => [link.match(/href="([^"]*)"/)?.[1], link.match(/aria-current="([^"]*)"/)?.[1]]);

    expect(items).toEqual([
      ['/tag/arduino/', undefined],
      ['/programs/', 'true'],
      ['/about/', 'page'],
    ]);
    expect(mainNav()).not.toContain('Posts');
  });

  it('has one theme button, hidden until its script runs', () => {
    const buttons = html.match(/<button\s[^>]*>/g) ?? [];

    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toContain('aria-label="Dark mode"');
    expect(buttons[0]).toMatch(/\shidden[\s>=]/);
  });

  it('links Follow, RSS and About in the footer, under the site name', () => {
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';

    expect(footer).toContain('PrinceTronics');
    expect(footer).toContain('href="/follow/"');
    expect(footer).toContain('href="/rss.xml"');
    expect(footer).toContain('href="/about/"');
  });

  it('fades between pages from an inline style, and not with reduced motion', () => {
    const head = html.match(/<head>[\s\S]*<\/head>/)?.[0] ?? '';
    const styles = [...head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css).join('');

    expect(styles).toContain('@view-transition{navigation:auto}');
    expect(styles).toMatch(/prefers-reduced-motion:\s*reduce\)\{@view-transition\{navigation:none\}/);
  });

  it('links the favicon', () => {
    expect(html).toMatch(/<link[^>]*rel="icon"[^>]*href="[^"]+"/);
  });

  it('leaves out the canonical URL and og:url for a page with no address of its own', async () => {
    const container = await createReactContainer();
    const notFound = await container.renderToString(BaseLayout, {
      props: { title: 'Page not found', description: 'This page does not exist.', menu: [] },
    });

    expect(notFound).not.toContain('rel="canonical"');
    expect(notFound).not.toContain('og:url');
  });
});
