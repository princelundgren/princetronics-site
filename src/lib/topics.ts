import { tagSlug } from './tags';

export type TopicId = 'raspberry-pi' | 'arduino' | 'programs';

export interface Topic {
  id: TopicId;
  label: string;
  shortLabel: string;
  href: string;
}

/** The topics in menu order. */
export const TOPICS: readonly Topic[] = [
  { id: 'raspberry-pi', label: 'Raspberry Pi', shortLabel: 'Raspberry Pi', href: '/tag/raspberry-pi/' },
  { id: 'arduino', label: 'Arduino', shortLabel: 'Arduino', href: '/tag/arduino/' },
  { id: 'programs', label: 'Programs & Technology', shortLabel: 'Programs', href: '/programs/' },
];

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;

/** The topics a post's tags put it under, in menu order: `programs` alone when they name no board, so never empty. */
export function topicsOf(tags: string[]): TopicId[] {
  const slugs = new Set(tags.map(tagSlug));
  const boards = TOPICS.filter(({ id }) => id !== 'programs' && slugs.has(id)).map(({ id }) => id);
  return boards.length > 0 ? boards : ['programs'];
}

/** The labels of `ids` in menu order, such as "Raspberry Pi, Arduino". */
export function topicLabels(ids: TopicId[]): string {
  return TOPICS.filter(({ id }) => ids.includes(id))
    .map(({ label }) => label)
    .join(', ');
}

/** The level a post's tags name, the easiest first if they name several. */
export function levelOf(tags: string[]): (typeof LEVELS)[number] | undefined {
  const slugs = new Set(tags.map(tagSlug));
  return LEVELS.find((level) => slugs.has(tagSlug(level)));
}
