import { join } from 'node:path';
import { getEntry } from 'astro:content';
import { resolveContentDir } from './content-dir';

const pageFile = (id: string) => join(resolveContentDir(process.env, process.cwd()), 'pages', `${id}.md`);

/** A page from the content folder's `pages/`; throws naming the file when it is missing. */
export async function requirePage(id: 'about' | 'follow' | 'home') {
  const page = await getEntry('pages', id);
  if (!page) {
    throw new Error(`Missing page: ${pageFile(id)}`);
  }
  return page;
}

/**
 * The home page's words and portrait from `pages/home.md`, with the `entry` whose body is *About me*. Throws naming the
 * file, and the field when one is missing.
 */
export async function requireHomePage() {
  const entry = await requirePage('home');
  const required = <K extends keyof typeof entry.data>(field: K) => {
    const value = entry.data[field];
    if (!value) {
      throw new Error(`${pageFile('home')} is missing \`${field}\` in its frontmatter`);
    }
    return value;
  };
  return {
    greeting: required('greeting'),
    name: required('name'),
    summary: required('summary'),
    portrait: required('portrait'),
    portraitAlt: required('portraitAlt'),
    entry,
  };
}
