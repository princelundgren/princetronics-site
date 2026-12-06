import type { ReactNode } from 'react';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { AstryxPage } from './AstryxPage';

export interface RelatedLink {
  label: string;
  href: string;
}

export interface TagLink {
  label: string;
  href: string;
}

export interface AstryxEntryFrameProps {
  title: string;
  summary: string;
  dateIso: string;
  dateLabel: string;
  updatedYear?: number;
  demo?: ReactNode;
  links: RelatedLink[];
  tags: TagLink[];
  suggestFixHref: string;
  discussion?: ReactNode;
  children?: ReactNode;
}

export function AstryxEntryFrame({
  title,
  summary,
  dateIso,
  dateLabel,
  updatedYear,
  demo,
  links,
  tags,
  suggestFixHref,
  discussion,
  children,
}: AstryxEntryFrameProps) {
  return (
    <AstryxPage width={760} gap={6}>
      <article>
        <VStack gap={6}>
          <VStack gap={3}>
            <Heading level={1} textWrap="balance">
              {title}
            </Heading>
            <Text as="p" type="large" color="secondary" textWrap="pretty" data-entry-summary="true">
              {summary}
            </Text>
          </VStack>

          {demo}

          <Text as="p" type="supporting" color="secondary" data-entry-date="true">
            <time dateTime={dateIso}>{dateLabel}</time>
            {updatedYear !== undefined ? `, updated ${updatedYear}` : ''}
          </Text>

          <VStack gap={4}>{children}</VStack>

          {links.length > 0 && (
            <HStack gap={3} wrap="wrap" align="center" data-entry-links="true">
              <Text weight="semibold">Links:</Text>
              {links.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </HStack>
          )}

          {tags.length > 0 && (
            <HStack gap={2} wrap="wrap" data-entry-tags="true">
              {tags.map((tag) => (
                <Token key={tag.href} label={tag.label} href={tag.href} size="sm" color="gray" />
              ))}
            </HStack>
          )}

          <VStack gap={3}>
            <Divider />
            <Text as="p" type="supporting" color="secondary">
              <Link href={suggestFixHref} color="secondary" type="supporting">
                Suggest a fix
              </Link>
            </Text>
          </VStack>

          {discussion}
        </VStack>
      </article>
    </AstryxPage>
  );
}
