import rss from '@astrojs/rss';
import { publishedPosts } from '../lib/entries';
import { postUrl } from '../lib/urls';

export async function GET() {
  const entries = await publishedPosts();
  return rss({
    title: 'PrinceTronics',
    description: 'Maker build guides and software projects, with the code and the lessons learned.',
    site: import.meta.env.SITE,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: entry.data.publishDate,
      link: postUrl(entry.id),
    })),
  });
}
