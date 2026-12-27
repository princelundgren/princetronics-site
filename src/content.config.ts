import { join } from 'node:path';
import { defineCollection, reference } from 'astro:content';
import { file, glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { checkCommentFilesHaveEntries } from './lib/comment-files';
import { resolveContentDir } from './lib/content-dir';
import { withoutDrafts } from './lib/without-drafts';
import { commentFileSchema, learningSchema, makePageSchema, makePostSchema } from './lib/schemas';

const contentDir = resolveContentDir(process.env, process.cwd());
checkCommentFilesHaveEntries(contentDir);

const entriesIn = (folder: string): Loader => {
  const loader = glob({ base: join(contentDir, folder), pattern: '*.{md,mdx}' });
  return import.meta.env.PROD ? withoutDrafts(loader) : loader;
};

const posts = defineCollection({
  loader: entriesIn('posts'),
  schema: ({ image }) =>
    makePostSchema(image).extend({
      relatedPosts: z.array(reference('posts')).default([]),
    }),
});

const learning = defineCollection({
  loader: file(join(contentDir, 'learning.json')),
  schema: learningSchema,
});

const pages = defineCollection({
  loader: glob({ base: join(contentDir, 'pages'), pattern: '*.md' }),
  schema: ({ image }) => makePageSchema(image),
});

const comments = defineCollection({
  loader: glob({ base: join(contentDir, 'comments'), pattern: '**/*.json' }),
  schema: commentFileSchema,
});

export const collections = { posts, learning, pages, comments };
