import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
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
  isGuide?: boolean;
  hasVideo?: boolean;
  isFeatured?: boolean;
  headingLevel?: 2 | 3;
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
  isGuide = false,
  hasVideo = false,
  isFeatured = false,
  headingLevel = 2,
}: AstryxEntryCardProps) {
  const kind = section === 'projects' ? 'Project' : 'Article';
  return (
    <article data-entry-card="true">
      <ClickableCard
        href={href}
        label={title}
        padding={5}
        variant={isFeatured ? 'muted' : 'default'}
        elevation="low"
        height="100%"
      >
        <VStack gap={4} height="100%">
          <AspectRatio ratio={16 / 10} fit="cover">
            <img
              src={coverSrc}
              alt={coverAlt}
              width={coverWidth}
              height={coverHeight}
              loading={isFeatured ? 'eager' : 'lazy'}
              decoding="async"
            />
          </AspectRatio>
          <VStack gap={2}>
            <HStack gap={2} align="center" wrap="wrap">
              {isFeatured && <Token label="Latest" size="sm" color="blue" />}
              <Token label={kind} size="sm" color={section === 'projects' ? 'blue' : 'gray'} />
              <Text as="p" type="supporting" color="secondary">
                <time dateTime={dateIso}>{dateLabel}</time>
              </Text>
              {isGuide && <Token label="Guide" size="sm" color="default" />}
              {hasVideo && <Token label="Video" size="sm" color="blue" />}
            </HStack>
            <Heading level={headingLevel} textWrap="balance">
              {title}
            </Heading>
            <Text as="p" color="secondary" textWrap="pretty">
              {summary}
            </Text>
          </VStack>
        </VStack>
      </ClickableCard>
    </article>
  );
}
