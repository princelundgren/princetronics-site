import { getCollection } from 'astro:content';
import type { Comment } from './schemas';

/** The old comments kept for a post, or none: most posts have no comments file. */
export async function oldCommentsFor(id: string): Promise<Comment[]> {
  const commentFiles = await getCollection('comments');
  return commentFiles.find((file) => file.id === `posts/${id}`)?.data.comments ?? [];
}
