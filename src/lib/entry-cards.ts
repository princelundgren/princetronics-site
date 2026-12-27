import { getImage } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import type { AstryxEntryCardProps } from '../components/astryx/AstryxEntryCard';
import { monthYear } from './dates';
import { tagSlug } from './tags';
import { levelOf, type TopicId, topicsOf } from './topics';
import { postUrl } from './urls';

export interface TopicLink {
  label: string;
  href: string;
  count: number;
}

export type HomeFeedFilter = 'all' | 'guides';
export type SectionFilter = 'all' | 'guides';

/** A post as any list shows it, with what the front page also prints and filters by. */
export interface EntryCard extends AstryxEntryCardProps {
  topics: TopicId[];
  level?: ReturnType<typeof levelOf>;
}

export async function toEntryCards(entries: CollectionEntry<'posts'>[]): Promise<EntryCard[]> {
  return Promise.all(
    entries.map(async (entry) => {
      const optimized = await getImage({ src: entry.data.cover, width: 640 });
      return {
        href: postUrl(entry.id),
        title: entry.data.title,
        summary: entry.data.summary,
        dateIso: entry.data.publishDate.toISOString(),
        dateLabel: monthYear(entry.data.publishDate),
        coverSrc: optimized.src,
        coverWidth: typeof optimized.attributes.width === 'number' ? optimized.attributes.width : 640,
        coverHeight: typeof optimized.attributes.height === 'number' ? optimized.attributes.height : 400,
        coverAlt: entry.data.coverAlt,
        isGuide: Boolean(entry.data.guide),
        hasVideo: Boolean(entry.data.video),
        topics: topicsOf(entry.data.tags),
        level: levelOf(entry.data.tags),
      };
    }),
  );
}

export function topTopics(entries: ReadonlyArray<{ data: { tags: string[] } }>): TopicLink[] {
  const counts = new Map<string, { label: string; count: number }>();
  for (const entry of entries) {
    for (const tag of entry.data.tags) {
      const slug = tagSlug(tag);
      const existing = counts.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(slug, { label: tag, count: 1 });
      }
    }
  }
  return [...counts.entries()]
    .sort(([, a], [, b]) => b.count - a.count || a.label.localeCompare(b.label))
    .map(([slug, { label, count }]) => ({ label, href: `/tag/${slug}/`, count }));
}

export function filterHomeEntries(entries: AstryxEntryCardProps[], filter: HomeFeedFilter): AstryxEntryCardProps[] {
  if (filter === 'all') return entries.slice(1);
  return entries.filter((entry) => entry.isGuide);
}

export function filterSectionEntries(
  entries: AstryxEntryCardProps[],
  filter: SectionFilter,
  query: string,
): AstryxEntryCardProps[] {
  const trimmed = query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (filter === 'guides' && !entry.isGuide) return false;
    if (!trimmed) return true;
    return entry.title.toLowerCase().includes(trimmed) || entry.summary.toLowerCase().includes(trimmed);
  });
}
