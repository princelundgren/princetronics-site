import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const astroFiles = (folder: string) =>
  (readdirSync(folder, { recursive: true }) as string[])
    .filter((path) => path.endsWith('.astro'))
    .map((path) => `${folder}/${path}`);

describe('custom styles', () => {
  it('write no colour of their own', () => {
    const literal = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|color|(?:ok)?lab|(?:ok)?lch)\(|(?<![\w-])(?:white|black)(?![\w-])/i;
    const styles = /<style[^>]*>([\s\S]*?)<\/style>|\sstyle="([^"]*)"/g;
    const offenders = astroFiles('src').filter((path) =>
      [...readFileSync(path, 'utf8').matchAll(styles)].some(([, block, inline]) => literal.test(block ?? inline ?? '')),
    );

    expect(offenders).toEqual([]);
  });

  it('reach outside their component only from the post frame', () => {
    const unscoped = /:global\(|<style[^>]*\bis:global\b/;
    const offenders = astroFiles('src').filter(
      (path) => !path.endsWith('/PostFrame.astro') && unscoped.test(readFileSync(path, 'utf8')),
    );

    expect(offenders).toEqual([]);
  });
});
