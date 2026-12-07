import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkCommentFilesHaveEntries } from '../src/lib/comment-files';

describe('checkCommentFilesHaveEntries', () => {
  let contentDir: string;

  const touch = (path: string) => {
    mkdirSync(join(contentDir, path, '..'), { recursive: true });
    writeFileSync(join(contentDir, path), '');
  };

  beforeEach(() => {
    contentDir = mkdtempSync(join(tmpdir(), 'comment-files-'));
  });

  afterEach(() => {
    rmSync(contentDir, { recursive: true, force: true });
  });

  it('accepts comments whose entry exists as .md or .mdx, drafts included', () => {
    touch('posts/robot.mdx');
    touch('posts/pins.md');
    touch('comments/posts/robot.json');
    touch('comments/posts/pins.json');

    expect(() => checkCommentFilesHaveEntries(contentDir)).not.toThrow();
  });

  it('accepts a content folder with no comments', () => {
    touch('posts/robot.mdx');

    expect(() => checkCommentFilesHaveEntries(contentDir)).not.toThrow();
  });

  it('fails naming a comments file whose entry was renamed', () => {
    touch('posts/read-433mhz-codes.mdx');
    touch('comments/posts/read-433mhz-code.json');

    expect(() => checkCommentFilesHaveEntries(contentDir)).toThrow(
      join(contentDir, 'comments/posts/read-433mhz-code.json'),
    );
  });

  it('fails for a comments file filed under the wrong folder', () => {
    touch('posts/robot.mdx');
    touch('comments/articles/robot.json');

    expect(() => checkCommentFilesHaveEntries(contentDir)).toThrow(/comments\/articles\/robot\.json/);
  });
});
