import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';

export interface AstryxEntryCardProps {
  href: string;
  title: string;
  summary: string;
  section: 'projects' | 'articles';
  dateIso: string;
  dateLabel: string;
  coverSrc: string;
  coverWidth: number;
  coverHeight: number;
  coverAlt: string;
}

export function AstryxEntryCard({
  href,
  title,
  summary,
  section,
  dateIso,
  dateLabel,
  coverSrc,
  coverWidth,
  coverHeight,
  coverAlt,
}: AstryxEntryCardProps) {
  const kind = section === 'projects' ? 'Project' : 'Article';
  return (
    <article data-entry-card="true">
      <Card padding={5} variant="default" elevation="low" height="100%">
        <VStack gap={4} height="100%">
          <img
            src={coverSrc}
            alt={coverAlt}
            width={coverWidth}
            height={coverHeight}
            loading="lazy"
            decoding="async"
            style={{
              width: '100%',
              height: 'auto',
              aspectRatio: '16 / 10',
              objectFit: 'cover',
              borderRadius: 'var(--radius-element)',
              display: 'block',
            }}
          />
          <VStack gap={2}>
            <HStack gap={2} align="center" wrap="wrap">
              <Token label={kind} size="sm" color={section === 'projects' ? 'blue' : 'gray'} />
              <Text as="p" type="supporting" color="secondary">
                <time dateTime={dateIso}>{dateLabel}</time>
              </Text>
            </HStack>
            <Heading level={2} textWrap="balance">
              <Link href={href} color="primary" type="inherit">
                {title}
              </Link>
            </Heading>
            <Text as="p" color="secondary" textWrap="pretty">
              {summary}
            </Text>
          </VStack>
        </VStack>
      </Card>
    </article>
  );
}
