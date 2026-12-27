import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterAll, describe, expect, it } from 'vitest';
import { scriptSizes } from './script-size';

const root = mkdtempSync(join(tmpdir(), 'script-size-'));
afterAll(() => rmSync(root, { recursive: true }));

const inline = 'document.documentElement.dataset.ready = "yes";';
const files = {
  'entry.js': 'import{a}from"./static.js";a();addEventListener("click",()=>import(`./lazy.js`));',
  'static.js': 'export const a=()=>{};',
  'lazy.js': 'import"./lazy-static.js";export const b=2;',
  'lazy-static.js': 'export const c=3;',
  'unreached.js': 'export const d=4;',
};
for (const [name, code] of Object.entries(files)) writeFileSync(join(root, name), code);
writeFileSync(
  join(root, 'index.html'),
  `<script type="module" src="/entry.js"></script><script>${inline}</script><script type="application/ld+json">{}</script>`,
);

const gzipped = (...codes: string[]) => codes.reduce((sum, code) => sum + gzipSync(code).length, 0);

describe('scriptSizes', () => {
  it('counts inline and module scripts with their static imports first, and dynamic imports in the total', () => {
    const { initial, total, sources } = scriptSizes('index.html', root);
    const first = gzipped(inline, files['entry.js'], files['static.js']);

    expect(initial).toBe(first);
    expect(total).toBe(first + gzipped(files['lazy.js'], files['lazy-static.js']));
    expect(sources).toHaveLength(5);
  });
});
