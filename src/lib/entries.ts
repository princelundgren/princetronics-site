import { type CollectionEntry, getCollection } from 'astro:content';

/** Whether an entry belongs on the site: drafts show in `astro dev` and never in a production build. */
export function isPublished(entry: { data: { draft: boolean } }, isProduction: boolean): boolean {
  return !isProduction || !entry.data.draft;
}

/** Sort comparator: newest `publishDate` first. */
export function byNewest(a: { data: { publishDate: Date } }, b: { data: { publishDate: Date } }): number {
  return b.data.publishDate.getTime() - a.data.publishDate.getTime();
}

/** Every published post, newest first. All listings, tag pages, and the feed go through this. */
export async function publishedPosts(): Promise<CollectionEntry<'posts'>[]> {
  const entries = await getCollection('posts', (entry) => isPublished(entry, import.meta.env.PROD));
  return entries.sort(byNewest);
}
