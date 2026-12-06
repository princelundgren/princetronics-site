// @ts-check
import { join } from 'node:path';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { resolveContentDir } from './src/lib/content-dir.ts';

const contentDir = resolveContentDir(process.env, process.cwd());

export default defineConfig({
  site: 'https://www.princetronics.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  prefetch: true,
  publicDir: join(contentDir, 'public'),
  vite: { build: { cssTarget: 'safari18' } },
  integrations: [mdx(), react(), sitemap()],
  markdown: { shikiConfig: { theme: 'github-dark-default' } },
});
