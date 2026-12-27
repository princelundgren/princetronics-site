import type { AnchorHTMLAttributes, HTMLAttributes, ImgHTMLAttributes, OlHTMLAttributes, ReactNode, TdHTMLAttributes } from 'react';
import { Blockquote } from '@astryxdesign/core/Blockquote';
import { Code } from '@astryxdesign/core/Code';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & { children?: ReactNode };
type CodeProps = HTMLAttributes<HTMLElement> & { 'data-block'?: string; children?: ReactNode };

/**
 * Element overrides for unified plain-prose Markdown/MDX HTML rendered inside `<AstryxHtml>`.
 * Because `<AstryxHtml>` wraps the whole fragment in one `<AstryxTheme>`, all elements
 * share theme and compound-component contexts (such as `TableContext`).
 * Note: `.mdx` entries are restricted to standard prose (no embedded React islands or custom
 * components), since post-processing HTML rewrites matching tags across the fragment.
 */
export const mdxComponents = {
  h2: ({ id, children }: HeadingProps) => (
    <Heading level={2} id={id}>
      {children}
    </Heading>
  ),
  h3: ({ id, children }: HeadingProps) => (
    <Heading level={3} id={id}>
      {children}
    </Heading>
  ),
  h4: ({ id, children }: HeadingProps) => (
    <Heading level={4} id={id}>
      {children}
    </Heading>
  ),
  p: ({ children }: { children?: ReactNode }) => (
    <Text as="p" textWrap="pretty">
      {children}
    </Text>
  ),
  a: ({ href, id, rel, children }: AnchorHTMLAttributes<HTMLAnchorElement> & { children?: ReactNode }) => (
    <Link href={href} id={id} rel={rel}>
      {children}
    </Link>
  ),
  hr: () => <Divider />,
  blockquote: ({ children }: { children?: ReactNode }) => <Blockquote>{children}</Blockquote>,
  table: ({ children, 'data-wiring': wiring }: { children?: ReactNode; 'data-wiring'?: string }) => (
    <Table dividers="rows" isStriped hasHover data-wiring={wiring}>
      {children}
    </Table>
  ),
  thead: ({ children }: { children?: ReactNode }) => <TableHeader>{children}</TableHeader>,
  tbody: ({ children }: { children?: ReactNode }) => <TableBody>{children}</TableBody>,
  tr: ({ children }: { children?: ReactNode }) => <TableRow>{children}</TableRow>,
  th: ({ children }: { children?: ReactNode }) => <TableHeaderCell>{children}</TableHeaderCell>,
  td: ({ children, style }: TdHTMLAttributes<HTMLTableCellElement>) => <TableCell style={style}>{children}</TableCell>,
  ul: ({ children }: HTMLAttributes<HTMLUListElement>) => (
    <ul
      style={{
        paddingInlineStart: 'var(--spacing-5)',
        listStyleType: 'disc',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-2)',
      }}
    >
      {children}
    </ul>
  ),
  ol: ({ start, children }: OlHTMLAttributes<HTMLOListElement>) => (
    <ol
      start={start}
      style={{
        paddingInlineStart: 'var(--spacing-5)',
        listStyleType: 'decimal',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-2)',
      }}
    >
      {children}
    </ol>
  ),
  li: ({ id, children }: HTMLAttributes<HTMLLIElement>) => <li id={id}>{children}</li>,
  pre: ({
    class: cls,
    className,
    style,
    children,
    ...props
  }: HTMLAttributes<HTMLPreElement> & { class?: string; children?: ReactNode }) => (
    <pre
      {...props}
      className={className ?? cls}
      style={{
        ...style,
        overflowX: 'auto',
        padding: 'var(--spacing-4)',
        borderRadius: 'var(--radius-container)',
      }}
    >
      {children}
    </pre>
  ),
  code: ({ 'data-block': isBlock, children, ...props }: CodeProps) =>
    isBlock ? (
      <code {...props} data-block={isBlock}>
        {children}
      </code>
    ) : (
      <Code>{children}</Code>
    ),
  img: ({ src, alt, width, height }: ImgHTMLAttributes<HTMLImageElement>) => (
    <img
      src={src}
      alt={alt ?? ''}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      style={{
        maxWidth: 'var(--photo-max-width, 100%)',
        height: 'auto',
        borderRadius: 'var(--radius-container)',
        display: 'block',
      }}
    />
  ),
};
