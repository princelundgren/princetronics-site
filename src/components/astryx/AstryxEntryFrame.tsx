import type { ReactNode } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Layout } from '@astryxdesign/core/Layout';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import type { Section as ContentSection } from '../../lib/urls';
import { AstryxTheme } from './AstryxTheme';

export interface RelatedLink {
  label: string;
  href: string;
  kind?: 'source' | 'article';
}

export interface TagLink {
  label: string;
  href: string;
}

export interface AstryxEntryFrameProps {
  section: ContentSection;
  area?: 'maker' | 'software';
  isGuide?: boolean;
  videoHref?: string;
  repoUrl?: string;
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
  section,
  area,
  isGuide,
  videoHref,
  repoUrl,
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
  const sectionLabel = section === 'projects' ? 'Project' : 'Article';
  const areaLabel = area === 'maker' ? 'Maker' : area === 'software' ? 'Software' : undefined;
  const headerWidth = demo ? 920 : 760;
  const showVideoAction = Boolean(videoHref && !demo);

  return (
    <AstryxTheme>
      <article>
        <VStack gap={0}>
          <Section variant="section" padding={0}>
            <Layout height="auto" contentWidth={headerWidth}>
              <VStack gap={5} paddingBlock={8} paddingInline={4}>
                <VStack gap={3}>
                  <HStack gap={2} wrap="wrap" align="center">
                    <Token label={sectionLabel} size="sm" color="default" />
                    {areaLabel && <Token label={areaLabel} size="sm" color="gray" />}
                    {isGuide && <Token label="Guide" size="sm" color="blue" />}
                    {videoHref && <Token label="Video" size="sm" color="teal" />}
                  </HStack>
                  <Heading level={1} type="display-2" textWrap="balance">
                    {title}
                  </Heading>
                  <Text as="p" type="large" color="secondary" textWrap="pretty" data-entry-summary="true">
                    {summary}
                  </Text>
                </VStack>

                {demo}

                <HStack justify="between" align="center" wrap="wrap" gap={3}>
                  <Text as="p" type="supporting" color="secondary" data-entry-date="true">
                    <time dateTime={dateIso}>{dateLabel}</time>
                    {updatedYear !== undefined ? `, updated ${updatedYear}` : ''}
                  </Text>
                  {(showVideoAction || repoUrl || isGuide) && (
                    <HStack gap={2} wrap="wrap">
                      {showVideoAction && (
                        <Button
                          label="Watch video"
                          href={videoHref}
                          variant="primary"
                          size="sm"
                          endContent={<Icon icon="externalLink" size="sm" />}
                        />
                      )}
                      {repoUrl && (
                        <Button
                          label="Source code"
                          href={repoUrl}
                          variant={showVideoAction ? 'secondary' : 'primary'}
                          size="sm"
                          endContent={<Icon icon="externalLink" size="sm" />}
                        />
                      )}
                      {isGuide && (
                        <Button label="Parts & tools" href="#what-youll-need" variant="secondary" size="sm" />
                      )}
                    </HStack>
                  )}
                </HStack>
              </VStack>
            </Layout>
          </Section>

          <Section variant="section" dividers={['top']} padding={0}>
            <Layout height="auto" contentWidth={760}>
              <VStack gap={5} paddingBlock={8} paddingInline={4}>
                {children}
              </VStack>
            </Layout>
          </Section>

          <Section variant="muted" dividers={['top']} padding={0}>
            <Layout height="auto" contentWidth={760}>
              <VStack gap={6} paddingBlock={8} paddingInline={4}>
                {links.length > 0 && (
                  <VStack gap={3} data-entry-links="true">
                    <Heading level={3} accessibilityLevel={2}>
                      Related &amp; source
                    </Heading>
                    <Grid columns={{ minWidth: 260, max: 2 }} gap={3}>
                      {links.map((link) => (
                        <ClickableCard key={link.href} label={link.label} href={link.href} variant="default" padding={4}>
                          <HStack justify="between" align="center" gap={3}>
                            <VStack gap={1}>
                              <Text type="supporting" color="secondary">
                                {link.kind === 'source' ? 'Repository' : 'Related article'}
                              </Text>
                              <Text weight="semibold" textWrap="balance">
                                {link.label}
                              </Text>
                            </VStack>
                            <Icon icon={link.kind === 'source' ? 'externalLink' : 'chevronRight'} size="sm" />
                          </HStack>
                        </ClickableCard>
                      ))}
                    </Grid>
                  </VStack>
                )}

                {tags.length > 0 && (
                  <VStack gap={2} data-entry-tags="true">
                    <Text type="supporting" weight="semibold" color="secondary">
                      Topics
                    </Text>
                    <HStack gap={2} wrap="wrap">
                      {tags.map((tag) => (
                        <Token key={tag.href} label={tag.label} href={tag.href} size="sm" color="default" />
                      ))}
                    </HStack>
                  </VStack>
                )}

                <Card variant="default" padding={4}>
                  <HStack justify="between" align="center" wrap="wrap" gap={3}>
                    <VStack gap={1}>
                      <Text weight="semibold">Found an error or outdated note?</Text>
                      <Text type="supporting" color="secondary">
                        Open a quick issue on GitHub so we can fix it.
                      </Text>
                    </VStack>
                    <Button
                      label="Suggest a fix"
                      href={suggestFixHref}
                      variant="secondary"
                      size="sm"
                      endContent={<Icon icon="externalLink" size="sm" />}
                    />
                  </HStack>
                </Card>

                {discussion}
              </VStack>
            </Layout>
          </Section>
        </VStack>
      </article>
    </AstryxTheme>
  );
}
