import type { AnchorHTMLAttributes, HTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { Code } from '@astryxdesign/core/Code';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { AstryxTheme } from './AstryxTheme';

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & { children?: ReactNode };
type CodeProps = HTMLAttributes<HTMLElement> & { 'data-block'?: string; children?: ReactNode };

export const mdxComponents = {
  h2: ({ id, children }: HeadingProps) => (
    <AstryxTheme>
      <Heading level={2} id={id}>
        {children}
      </Heading>
    </AstryxTheme>
  ),
  h3: ({ id, children }: HeadingProps) => (
    <AstryxTheme>
      <Heading level={3} id={id}>
        {children}
      </Heading>
    </AstryxTheme>
  ),
  h4: ({ id, children }: HeadingProps) => (
    <AstryxTheme>
      <Heading level={4} id={id}>
        {children}
      </Heading>
    </AstryxTheme>
  ),
  p: ({ children }: { children?: ReactNode }) => (
    <AstryxTheme>
      <Text as="p" textWrap="pretty">
        {children}
      </Text>
    </AstryxTheme>
  ),
  a: ({ href, children }: AnchorHTMLAttributes<HTMLAnchorElement> & { children?: ReactNode }) => (
    <AstryxTheme>
      <Link href={href}>{children}</Link>
    </AstryxTheme>
  ),
  hr: () => (
    <AstryxTheme>
      <Divider />
    </AstryxTheme>
  ),
  blockquote: ({ children }: { children?: ReactNode }) => (
    <AstryxTheme>
      <blockquote>
        <Card variant="muted" padding={4}>
          {children}
        </Card>
      </blockquote>
    </AstryxTheme>
  ),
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
      <AstryxTheme>
        <Code>{children}</Code>
      </AstryxTheme>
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
        maxWidth: '100%',
        height: 'auto',
        borderRadius: 'var(--radius-container)',
        display: 'block',
      }}
    />
  ),
};
