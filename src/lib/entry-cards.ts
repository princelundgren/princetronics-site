import { getImage } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import type { AstryxEntryCardProps } from '../components/astryx/AstryxEntryCard';
import { monthYear } from './dates';
import { entryUrl, type Section } from './urls';

export async function toEntryCards(entries: CollectionEntry<Section>[]): Promise<AstryxEntryCardProps[]> {
  return Promise.all(
    entries.map(async (entry) => {
      const optimized = await getImage({ src: entry.data.cover, width: 480 });
      const section = entry.collection;
      return {
        href: entryUrl(section, entry.id),
        title: entry.data.title,
        summary: entry.data.summary,
        section,
        dateIso: entry.data.publishDate.toISOString(),
        dateLabel: monthYear(entry.data.publishDate),
        coverSrc: optimized.src,
        coverWidth: typeof optimized.attributes.width === 'number' ? optimized.attributes.width : 480,
        coverHeight: typeof optimized.attributes.height === 'number' ? optimized.attributes.height : 300,
        coverAlt: entry.data.coverAlt,
      };
    }),
  );
}
