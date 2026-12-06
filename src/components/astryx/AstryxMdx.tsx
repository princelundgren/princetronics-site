import type { AnchorHTMLAttributes, HTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { Code } from '@astryxdesign/core/Code';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & { children?: ReactNode };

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
  a: ({ href, children }: AnchorHTMLAttributes<HTMLAnchorElement> & { children?: ReactNode }) => (
    <Link href={href}>{children}</Link>
  ),
  hr: () => <Divider />,
  blockquote: ({ children }: { children?: ReactNode }) => (
    <Card variant="muted" padding={4}>
      {children}
    </Card>
  ),
  code: ({ className, children }: { className?: string; children?: ReactNode }) => {
    if (className) return <code className={className}>{children}</code>;
    return <Code>{children}</Code>;
  },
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
