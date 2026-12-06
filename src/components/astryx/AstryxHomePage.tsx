import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Layout } from '@astryxdesign/core/Layout';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { AstryxEntryCardProps } from './AstryxEntryCard';
import { AstryxEntryList } from './AstryxEntryList';
import { AstryxTheme } from './AstryxTheme';

export interface AstryxHomePageProps {
  summary: string;
  entries: AstryxEntryCardProps[];
}

export function AstryxHomePage({ summary, entries }: AstryxHomePageProps) {
  return (
    <AstryxTheme>
      <VStack gap={0}>
        <Section variant="section" padding={0}>
          <Layout height="auto" contentWidth={960}>
            <VStack gap={4} paddingBlock={10} paddingInline={4}>
              <Heading level={1} type="display-2" textWrap="balance">
                PrinceTronics
              </Heading>
              <VStack maxWidth={640}>
                <Text as="p" type="large" color="secondary" textWrap="pretty">
                  {summary}
                </Text>
              </VStack>
              <HStack gap={3} wrap="wrap">
                <Button label="Browse projects" href="/projects/" variant="primary" size="md" />
                <Button label="Read articles" href="/articles/" variant="secondary" size="md" />
              </HStack>
            </VStack>
          </Layout>
        </Section>

        <Section variant="muted" dividers={['top']} padding={0}>
          <Layout height="auto" contentWidth={960}>
            <VStack gap={5} paddingBlock={8} paddingInline={4}>
              <AstryxEntryList entries={entries} />
            </VStack>
          </Layout>
        </Section>
      </VStack>
    </AstryxTheme>
  );
}
