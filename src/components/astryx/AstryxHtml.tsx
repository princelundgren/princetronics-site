import { Fragment } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';
import { type Components, toJsxRuntime } from 'hast-util-to-jsx-runtime';
import rehypeParse from 'rehype-parse';
import { unified } from 'unified';
import { mdxComponents } from './AstryxMdx';
import { AstryxTheme } from './AstryxTheme';

const parser = unified().use(rehypeParse, { fragment: true });

export interface AstryxHtmlProps {
  html: string;
}

export function AstryxHtml({ html }: AstryxHtmlProps) {
  const tree = parser.parse(html);
  return (
    <AstryxTheme>
      {toJsxRuntime(tree, {
        Fragment,
        jsx,
        jsxs,
        components: mdxComponents as Components,
      })}
    </AstryxTheme>
  );
}
