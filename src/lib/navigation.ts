import { publishedPosts } from './entries';
import { TOPICS, topicsOf, type TopicId } from './topics';

export interface MenuItem {
  label: string;
  shortLabel: string;
  href: string;
  /** For `aria-current`: `page` on the item's own page, `true` on a page that belongs to its topic. */
  current?: 'page' | 'true';
}

/**
 * The menu: each topic that has a post, and About. `path` is the page being rendered and `topics` the topics it
 * belongs to.
 */
export function menuItems(posts: { data: { tags: string[] } }[], path?: string, topics: TopicId[] = []): MenuItem[] {
  const used = new Set(posts.flatMap((post) => topicsOf(post.data.tags)));
  const items: (MenuItem & { id?: TopicId })[] = [
    ...TOPICS.filter(({ id }) => used.has(id)),
    { label: 'About', shortLabel: 'About', href: '/about/' },
  ];
  return items.map(({ id, label, shortLabel, href }) => {
    const current = href === path ? 'page' : id && topics.includes(id) ? 'true' : undefined;
    return { label, shortLabel, href, ...(current && { current }) };
  });
}

/** `menuItems` for the published posts. */
export async function siteMenu(path?: string, topics?: TopicId[]): Promise<MenuItem[]> {
  return menuItems(await publishedPosts(), path, topics);
}
