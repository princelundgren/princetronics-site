import { beforeAll, describe, expect, it } from 'vitest';
import BaseLayout from '../src/layouts/BaseLayout.astro';
import { createReactContainer } from './astro-container';

describe('BaseLayout', () => {
  let html: string;

  beforeAll(async () => {
    const container = await createReactContainer();
    html = await container.renderToString(BaseLayout, {
      props: { title: 'About', description: 'Who writes this site.', canonicalPath: '/about/', showLearning: false },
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

  it('has Posts and About in the navigation, and Learning only when asked', () => {
    const nav = html.match(/<nav[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0] ?? '';

    expect(nav).toContain('href="/posts/"');
    expect(nav).toContain('href="/about/"');
    expect(nav).not.toContain('href="/learning/"');
  });

  it('links Follow, RSS and About in the footer, under the site name', () => {
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';

    expect(footer).toContain('PrinceTronics');
    expect(footer).toContain('href="/follow/"');
    expect(footer).toContain('href="/rss.xml"');
    expect(footer).toContain('href="/about/"');
  });

  it('opens the top navigation with a home link named PrinceTronics', () => {
    const nav = html.match(/<nav[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0] ?? '';

    expect(nav).toMatch(/<a[^>]*href="\/"[^>]*>(?:(?!<\/a>)[\s\S])*<img[^>]*src="[^"]+"[^>]*alt="PrinceTronics"/);
  });

  it('links the favicon', () => {
    expect(html).toMatch(/<link[^>]*rel="icon"[^>]*href="[^"]+"/);
  });

  it('marks the current section in the navigation', async () => {
    const container = await createReactContainer();
    const posts = await container.renderToString(BaseLayout, {
      props: { title: 'Posts', description: 'All posts.', canonicalPath: '/posts/', showLearning: false, currentSection: 'posts' },
    });
    const nav = posts.match(/<nav[^>]*aria-label="Main"[\s\S]*?<\/nav>/)?.[0] ?? '';

    expect(nav).toMatch(/<a[^>]*aria-current="page"[^>]*href="\/posts\/"|<a[^>]*href="\/posts\/"[^>]*aria-current="page"/);
    expect(nav.match(/aria-current/g)).toHaveLength(1);
    expect(html).not.toContain('aria-current');
  });

  it('leaves out the canonical URL and og:url for a page with no address of its own', async () => {
    const container = await createReactContainer();
    const notFound = await container.renderToString(BaseLayout, {
      props: { title: 'Page not found', description: 'This page does not exist.', showLearning: false },
    });

    expect(notFound).not.toContain('rel="canonical"');
    expect(notFound).not.toContain('og:url');
  });
});
