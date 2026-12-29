import { Fragment } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';
import { VStack } from '@astryxdesign/core/VStack';
import { type Components, toJsxRuntime } from 'hast-util-to-jsx-runtime';
import rehypeParse from 'rehype-parse';
import { unified } from 'unified';
import { markWiring } from '../../lib/wiring';
import { mdxComponents } from './AstryxMdx';
import { AstryxTheme } from './AstryxTheme';

const parser = unified().use(rehypeParse, { fragment: true });

export interface AstryxHtmlProps {
  html: string;
}

export function AstryxHtml({ html }: AstryxHtmlProps) {
  if (!html.trim()) return null;
  const tree = markWiring(parser.parse(html));
  return (
    <AstryxTheme>
      <VStack gap={4} data-html-body="true">
        {toJsxRuntime(tree, {
          Fragment,
          jsx,
          jsxs,
          components: mdxComponents as Components,
        })}
      </VStack>
    </AstryxTheme>
  );
}
