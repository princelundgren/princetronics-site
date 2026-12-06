import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Carousel } from '@astryxdesign/core/Carousel';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Layout } from '@astryxdesign/core/Layout';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { OverflowList } from '@astryxdesign/core/OverflowList';
import { Section } from '@astryxdesign/core/Section';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { defaultThemeSlug, themes } from '../../astryx-themes';
import { filterHomeEntries, type HomeFeedFilter, type TopicLink } from '../../lib/entry-cards';
import { useThemeMode } from '../../lib/theme-mode';
import { AstryxEntryCard, type AstryxEntryCardProps } from './AstryxEntryCard';
import { AstryxEntryList } from './AstryxEntryList';

export interface AstryxHomePageProps {
  summary: string;
  entries: AstryxEntryCardProps[];
  topics: TopicLink[];
}

export function AstryxHomePage({ summary, entries, topics }: AstryxHomePageProps) {
  const [filter, setFilter] = useState<HomeFeedFilter>('all');
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [mode] = useThemeMode();

  const [featured, ...restEntries] = entries;
  const projectCount = entries.filter((entry) => entry.section === 'projects').length;
  const articleCount = entries.filter((entry) => entry.section === 'articles').length;
  const hasGuides = entries.some((entry) => entry.isGuide);
  const videoShowcase = entries.length >= 6 ? entries.filter((entry) => entry.hasVideo) : [];
  const filteredEntries = filterHomeEntries(entries, filter);

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <VStack gap={0}>
        <Section variant="section" padding={0}>
          <Layout height="auto" contentWidth={1040}>
            <VStack gap={6} paddingBlock={10} paddingInline={4}>
              <Grid columns={{ minWidth: 320, max: 2 }} gap={8} align="center">
                <VStack gap={5}>
                  <VStack gap={3}>
                    <Heading level={1} type="display-2" textWrap="balance">
                      PrinceTronics
                    </Heading>
                    <Text as="p" type="large" color="secondary" textWrap="pretty">
                      {summary}
                    </Text>
                  </VStack>
                  <HStack gap={3} wrap="wrap">
                    <Button label="Browse projects" href="/projects/" variant="primary" size="md" />
                    <Button label="Read articles" href="/articles/" variant="secondary" size="md" />
                  </HStack>
                  <MetadataList orientation="horizontal">
                    <MetadataListItem label="Projects">{projectCount}</MetadataListItem>
                    <MetadataListItem label="Articles">{articleCount}</MetadataListItem>
                    <MetadataListItem label="Topics">{topics.length}</MetadataListItem>
                  </MetadataList>
                </VStack>

                {featured && <AstryxEntryCard {...featured} isFeatured headingLevel={2} />}
              </Grid>
            </VStack>
          </Layout>
        </Section>

        {videoShowcase.length >= 2 && (
          <Section variant="muted" dividers={['top']} padding={0}>
            <Layout height="auto" contentWidth={1040}>
              <VStack gap={4} paddingBlock={8} paddingInline={4}>
                <HStack justify="between" align="center" wrap="wrap" gap={3}>
                  <Heading level={2}>Video demos</Heading>
                  <Button label="All projects" href="/projects/" variant="ghost" size="sm" />
                </HStack>
                <Carousel aria-label="Video demo projects" gap={4} hasButtons hasEdgeFade hasSnap>
                  {videoShowcase.map((entry) => (
                    <VStack key={entry.href} width={320}>
                      <AstryxEntryCard {...entry} headingLevel={3} />
                    </VStack>
                  ))}
                </Carousel>
              </VStack>
            </Layout>
          </Section>
        )}

        {restEntries.length > 0 && (
          <Section variant="muted" dividers={['top']} padding={0}>
            <Layout height="auto" contentWidth={1040}>
              <VStack gap={5} paddingBlock={8} paddingInline={4}>
                <HStack justify="between" align="center" wrap="wrap" gap={4}>
                  <Heading level={2}>Explore projects &amp; articles</Heading>
                  <SegmentedControl
                    label="Filter entries"
                    value={filter}
                    onChange={(value) => setFilter(value as HomeFeedFilter)}
                    size="sm"
                  >
                    <SegmentedControlItem value="all" label="All" />
                    {projectCount > 0 && <SegmentedControlItem value="projects" label="Projects" />}
                    {hasGuides && <SegmentedControlItem value="guides" label="Guides" />}
                    {articleCount > 0 && <SegmentedControlItem value="articles" label="Articles" />}
                  </SegmentedControl>
                </HStack>

                {topics.length > 0 &&
                  (showAllTopics ? (
                    <HStack gap={2} wrap="wrap" align="center">
                      {topics.map((topic) => (
                        <Token key={topic.href} label={topic.label} href={topic.href} size="sm" color="default" />
                      ))}
                      <Token label="Show fewer" size="sm" color="gray" onClick={() => setShowAllTopics(false)} />
                    </HStack>
                  ) : (
                    <OverflowList
                      gap={2}
                      overflowRenderer={(overflowItems) => (
                        <Token
                          label={`+${overflowItems.length} more`}
                          size="sm"
                          color="gray"
                          onClick={() => setShowAllTopics(true)}
                        />
                      )}
                    >
                      {topics.map((topic) => (
                        <Token key={topic.href} label={topic.label} href={topic.href} size="sm" color="default" />
                      ))}
                    </OverflowList>
                  ))}

                <AstryxEntryList entries={filteredEntries} headingLevel={3} />
              </VStack>
            </Layout>
          </Section>
        )}

        <Section variant="section" dividers={['top']} padding={0}>
          <Layout height="auto" contentWidth={1040}>
            <HStack justify="between" align="center" wrap="wrap" gap={4} paddingBlock={8} paddingInline={4}>
              <VStack gap={1} maxWidth={560}>
                <Heading level={2}>Follow along</Heading>
                <Text as="p" color="secondary" textWrap="pretty">
                  New build guides and engineering articles, delivered by RSS with no newsletter clutter.
                </Text>
              </VStack>
              <HStack gap={3} wrap="wrap">
                <Button label="Subscribe via RSS" href="/rss.xml" variant="primary" size="md" />
                <Button label="How to follow" href="/follow/" variant="secondary" size="md" />
              </HStack>
            </HStack>
          </Layout>
        </Section>
      </VStack>
    </Theme>
  );
}
