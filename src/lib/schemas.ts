import { z } from 'astro/zod';
import { BENCH_PARTS } from './bench-parts';
import { tagSlug } from './tags';
import { youtubeEmbedUrl } from './youtube';

/** The `image()` helper Astro passes to a collection schema; tests pass a stand-in. */
export type ImageField<T extends z.ZodType = z.ZodType> = () => T;

const partSchema = z.object({
  name: z.string(),
  quantity: z.number().int().positive(),
  price: z.string().optional(),
  whereToBuy: z.string().optional(),
});

const guideSchema = z.object({
  parts: z.array(partSchema).min(1),
  tools: z.array(z.string()),
});

const videoSchema = z
  .url({ protocol: /^https$/, hostname: /^(www\.)?youtube\.com$/ })
  .refine((url) => Boolean(youtubeEmbedUrl(url)), {
    error: (issue) => `Video ${JSON.stringify(issue.input)} must be a YouTube watch URL: https://www.youtube.com/watch?v=<id>`,
  });

const tagSchema = z.string().refine((tag) => tagSlug(tag) !== '', {
  error: (issue) => `Tag ${JSON.stringify(issue.input)} needs at least one ASCII letter or digit to make its page URL`,
});

function entryFields<T extends z.ZodType>(image: ImageField<T>) {
  return {
    title: z.string(),
    summary: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    tags: z.array(tagSchema).default([]),
    cover: image(),
    coverAlt: z.string(),
    legacySlug: z.string().optional(),
  };
}

/** Post frontmatter, without `relatedPosts`, which needs Astro's `reference()` and is added in the content config. */
export function makePostSchema<T extends z.ZodType>(image: ImageField<T>) {
  return z.object({
    ...entryFields(image),
    area: z.enum(['maker', 'software']).optional(),
    repoUrl: z.httpUrl().optional(),
    video: videoSchema.optional(),
    guide: guideSchema.optional(),
    bench: z.enum(BENCH_PARTS.map(({ id }) => id)).optional(),
  });
}

/** One entry of `learning.json`. */
export const learningSchema = z.object({
  id: z.string(),
  title: z.string(),
  url: z.httpUrl(),
  type: z.enum(['guide', 'open-source', 'course']),
  topic: z.string(),
  why: z.string(),
});

/** Frontmatter of a page in `pages/`. Only `home.md` has the fields past `summary`; `requireHomePage` requires them. */
export function makePageSchema<T extends z.ZodType>(image: ImageField<T>) {
  return z.object({
    title: z.string(),
    summary: z.string(),
    greeting: z.string().optional(),
    name: z.string().optional(),
    portrait: image().optional(),
    portraitAlt: z.string().optional(),
  });
}

const commentSchema = z.object({
  id: z.number().int().positive(),
  parent: z.number().int().positive().nullable(),
  author: z.string(),
  date: z.coerce.date(),
  text: z.string(),
});

/** A file of old comments for one entry: `comments/<section>/<slug>.json`. */
export const commentFileSchema = z.object({
  comments: z.array(commentSchema),
});

export type Comment = z.infer<typeof commentSchema>;
export type Guide = z.infer<typeof guideSchema>;
export type LearningEntry = z.infer<typeof learningSchema>;
