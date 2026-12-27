import { topicsOf } from './topics';

interface PostLike {
  id: string;
  data: { tags: string[]; relatedPosts: { id: string }[] };
}

/**
 * The other posts to offer under `post`, three at most: its `relatedPosts` that are in `all`, in their order, then
 * those sharing a topic with it, in the order of `all`.
 */
export function morePosts<T extends PostLike>(post: T, all: T[]): T[] {
  const topics = new Set(topicsOf(post.data.tags));
  const related = post.data.relatedPosts.flatMap(({ id }) => all.filter((other) => other.id === id));
  const sameTopic = all.filter((other) => topicsOf(other.data.tags).some((topic) => topics.has(topic)));
  return [...new Set([...related, ...sameTopic])].filter((other) => other.id !== post.id).slice(0, 3);
}
