import { useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Layout } from '@astryxdesign/core/Layout';
import { OverflowList } from '@astryxdesign/core/OverflowList';
import { Section } from '@astryxdesign/core/Section';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Theme } from '@astryxdesign/core/theme';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { defaultThemeSlug, themes } from '../../astryx-themes';
import { filterSectionEntries, type SectionFilter, type TopicLink } from '../../lib/entry-cards';
import { useThemeMode } from '../../lib/theme-mode';
import type { AstryxEntryCardProps } from './AstryxEntryCard';
import { AstryxEntryList } from './AstryxEntryList';

export interface AstryxSectionPageProps {
  heading: string;
  description?: string;
  entries: AstryxEntryCardProps[];
  topics?: TopicLink[];
}

export function AstryxSectionPage({ heading, description, entries, topics = [] }: AstryxSectionPageProps) {
  const [filter, setFilter] = useState<SectionFilter>('all');
  const [query, setQuery] = useState('');
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [mode] = useThemeMode();

  const hasProjects = entries.some((entry) => entry.section === 'projects');
  const hasArticles = entries.some((entry) => entry.section === 'articles');
  const isMixed = hasProjects && hasArticles;
  const hasGuides =
    !isMixed && entries.some((entry) => entry.isGuide) && entries.some((entry) => !entry.isGuide);
  const hasVideos =
    !isMixed && entries.some((entry) => entry.hasVideo) && entries.some((entry) => !entry.hasVideo);
  const showSegments = isMixed || hasGuides || hasVideos;
  const showToolbar = entries.length > 1;

  const filtered = filterSectionEntries(entries, filter, query);
  const isFiltered = filter !== 'all' || query.trim() !== '';

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <VStack gap={0}>
        <Section variant="section" padding={0}>
          <Layout height="auto" contentWidth={1040}>
            <VStack gap={5} paddingBlock={8} paddingInline={4}>
              <VStack gap={2}>
                <HStack gap={3} align="center" wrap="wrap">
                  <Heading level={1} type="display-2" textWrap="balance">
                    {heading}
                  </Heading>
                  <Badge label={entries.length} />
                </HStack>
                {description && (
                  <Text as="p" type="large" color="secondary" textWrap="pretty">
                    {description}
                  </Text>
                )}
              </VStack>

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
            </VStack>
          </Layout>
        </Section>

        <Section variant="muted" dividers={['top']} padding={0}>
          <Layout height="auto" contentWidth={1040}>
            <VStack gap={5} paddingBlock={8} paddingInline={4}>
              {showToolbar && (
                <HStack justify="between" align="center" wrap="wrap" gap={3}>
                  <TextInput
                    type="search"
                    label="Filter entries by keyword"
                    isLabelHidden
                    placeholder="Filter by title or summary…"
                    startIcon="search"
                    hasClear
                    enterKeyHint="search"
                    size="sm"
                    width={280}
                    value={query}
                    onChange={setQuery}
                  />
                  {showSegments && (
                    <SegmentedControl
                      label="Filter entries"
                      value={filter}
                      onChange={(value) => setFilter(value as SectionFilter)}
                      size="sm"
                    >
                      <SegmentedControlItem value="all" label="All" />
                      {isMixed && <SegmentedControlItem value="projects" label="Projects" />}
                      {isMixed && <SegmentedControlItem value="articles" label="Articles" />}
                      {hasGuides && <SegmentedControlItem value="guides" label="Guides" />}
                      {hasVideos && <SegmentedControlItem value="video" label="Video" />}
                    </SegmentedControl>
                  )}
                </HStack>
              )}

              {isFiltered && (
                <Text as="p" type="supporting" color="secondary">
                  Showing {filtered.length} of {entries.length}
                </Text>
              )}

              {filtered.length > 0 ? (
                <AstryxEntryList entries={filtered} />
              ) : isFiltered ? (
                <EmptyState
                  title="No matching entries"
                  description="Try a different keyword or clear the active filter."
                  headingLevel={2}
                  actions={
                    <Button
                      label="Clear filters"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setFilter('all');
                        setQuery('');
                      }}
                    />
                  }
                />
              ) : (
                <EmptyState
                  title="No entries yet"
                  description="Nothing has been published here yet."
                  headingLevel={2}
                />
              )}
            </VStack>
          </Layout>
        </Section>
      </VStack>
    </Theme>
  );
}
