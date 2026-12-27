import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { gzipSync } from 'node:zlib';
import ts from 'typescript';

/** The specifiers a module imports: with its own load (`now`), or later through `import()` (`later`). */
function importsOf(code: string) {
  const now: string[] = [];
  const later: string[] = [];
  const visit = (node: ts.Node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      now.push((node.moduleSpecifier as ts.StringLiteral).text);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const [specifier] = node.arguments;
      if (!specifier || !ts.isStringLiteralLike(specifier)) {
        throw new Error(`Cannot follow import(${specifier?.getText() ?? ''}): its path is not a literal`);
      }
      later.push(specifier.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('script.js', code, ts.ScriptTarget.Latest, true));
  return { now, later };
}

/**
 * The gzipped bytes of script a built page under `root` loads: `initial` is its inline and `src` scripts with their
 * static imports, `total` adds everything reached through `import()`. `sources` holds the code of each script counted.
 * Astro islands name their code in attributes, which this does not read.
 */
export function scriptSizes(page: string, root = 'dist') {
  const html = readFileSync(join(root, page), 'utf8');
  const seen = new Set<string>();
  const sources: string[] = [];
  const deferred: string[] = [];
  // `from` is the served path of the file holding the code.
  const count = (code: string, from: string): number => {
    sources.push(code);
    const { now, later } = importsOf(code);
    const resolve = (specifier: string) => posix.resolve(posix.dirname(from), specifier);
    deferred.push(...later.map(resolve));
    return now.map(resolve).reduce((sum, path) => sum + load(path), gzipSync(code).length);
  };
  const load = (path: string): number => {
    if (seen.has(path)) return 0;
    seen.add(path);
    return count(readFileSync(join(root, path), 'utf8'), path);
  };

  let initial = 0;
  for (const [, attributes = '', body = ''] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const type = attributes.match(/\btype="([^"]*)"/)?.[1];
    if (type && type !== 'module' && type !== 'text/javascript') continue;
    const src = attributes.match(/\bsrc="([^"]*)"/)?.[1];
    initial += src ? load(posix.resolve('/', src)) : count(body, `/${page}`);
  }
  let total = initial;
  // `deferred` grows while it is walked: a file loaded later may import later too.
  for (const path of deferred) total += load(path);
  return { initial, total, sources };
}
