// @ts-check
import { join } from 'node:path';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { resolveContentDir } from './src/lib/content-dir.ts';

const contentDir = resolveContentDir(process.env, process.cwd());

/** @type {import('shiki').ShikiTransformer} */
const markBlockCode = {
  name: 'princetronics-mark-block-code',
  code(node) {
    node.properties['data-block'] = 'true';
  },
};

export default defineConfig({
  site: 'https://www.princetronics.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  prefetch: true,
  publicDir: join(contentDir, 'public'),
  vite: {
    build: {
      cssTarget: 'safari18',
      // The bundled libraries' licences ask for their notices to go with the code.
      rolldownOptions: { output: { comments: { legal: true } } },
    },
  },
  integrations: [mdx(), react(), sitemap()],
  markdown: {
    shikiConfig: {
      theme: 'github-dark-default',
      transformers: [markBlockCode],
    },
  },
});
