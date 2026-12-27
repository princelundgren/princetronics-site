import { describe, expect, it } from 'vitest';
import { morePosts } from '../src/lib/more-posts';

const post = (id: string, tags: string[], related: string[] = []) => ({
  id,
  data: { tags, relatedPosts: related.map((relatedId) => ({ id: relatedId })) },
});
const ids = (posts: { id: string }[]) => posts.map(({ id }) => id);

const b = post('b', ['Arduino']);
const c = post('c', ['Arduino']);
const d = post('d', ['Arduino']);
const x = post('x', ['CI']);

describe('morePosts', () => {
  it('puts chosen related posts first, then the same topic, three at most, never itself', () => {
    const a = post('a', ['Arduino'], ['x']);

    expect(ids(morePosts(a, [a, b, c, d, x]))).toEqual(['x', 'b', 'c']);
  });

  it('skips a related post that is not published', () => {
    const a = post('a', ['Arduino'], ['draft']);

    expect(ids(morePosts(a, [a, b]))).toEqual(['b']);
  });

  it('lists a related post of the same topic once, and never the post itself', () => {
    const a = post('a', ['Arduino'], ['c', 'a']);

    expect(ids(morePosts(a, [a, b, c]))).toEqual(['c', 'b']);
  });
});
