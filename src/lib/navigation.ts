import { getCollection } from 'astro:content';
import { publishedPosts } from './entries';
import { TOPICS, topicsOf, type TopicId } from './topics';

export interface MenuItem {
  label: string;
  shortLabel: string;
  href: string;
  /** For `aria-current`: `page` on the item's own page, `true` on a page that belongs to its topic. */
  current?: 'page' | 'true';
}

/** Whether the navigation links Learning: only once the learning list has entries. */
export async function hasLearningEntries(): Promise<boolean> {
  return (await getCollection('learning')).length > 0;
}

/**
 * The menu: each topic that has a post, Learning if `hasLearning`, and About. `path` is the page being rendered and
 * `topics` the topics it belongs to.
 */
export function menuItems(
  posts: { data: { tags: string[] } }[],
  hasLearning: boolean,
  path?: string,
  topics: TopicId[] = [],
): MenuItem[] {
  const used = new Set(posts.flatMap((post) => topicsOf(post.data.tags)));
  const items: (MenuItem & { id?: TopicId })[] = [
    ...TOPICS.filter(({ id }) => used.has(id)),
    ...(hasLearning ? [{ label: 'Learning', shortLabel: 'Learning', href: '/learning/' }] : []),
    { label: 'About', shortLabel: 'About', href: '/about/' },
  ];
  return items.map(({ id, label, shortLabel, href }) => {
    const current = href === path ? 'page' : id && topics.includes(id) ? 'true' : undefined;
    return { label, shortLabel, href, ...(current && { current }) };
  });
}

/** `menuItems` for the published posts and the learning list. */
export async function siteMenu(path?: string, topics?: TopicId[]): Promise<MenuItem[]> {
  return menuItems(await publishedPosts(), await hasLearningEntries(), path, topics);
}
