import type { ReactNode } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Code } from '@astryxdesign/core/Code';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Layout } from '@astryxdesign/core/Layout';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { AstryxTheme } from './AstryxTheme';

export interface AstryxProsePageProps {
  title: string;
  summary?: string;
  feedUrl?: string;
  children?: ReactNode;
}

export function AstryxProsePage({ title, summary, feedUrl, children }: AstryxProsePageProps) {
  return (
    <AstryxTheme>
      <VStack gap={0}>
        <Section variant="section" padding={0}>
          <Layout height="auto" contentWidth={760}>
            <VStack gap={3} paddingBlock={8} paddingInline={4}>
              <Heading level={1} type="display-2" textWrap="balance">
                {title}
              </Heading>
              {summary && (
                <Text as="p" type="large" color="secondary" textWrap="pretty">
                  {summary}
                </Text>
              )}
            </VStack>
          </Layout>
        </Section>

        <Section variant="section" dividers={['top']} padding={0}>
          <Layout height="auto" contentWidth={760}>
            <VStack gap={5} paddingBlock={8} paddingInline={4}>
              {children}
              {feedUrl && (
                <Card variant="muted" padding={4}>
                  <HStack justify="between" align="center" wrap="wrap" gap={3}>
                    <VStack gap={1}>
                      <Text weight="semibold">RSS feed</Text>
                      <Text as="p" type="supporting" color="secondary">
                        <Code>{feedUrl}</Code>
                      </Text>
                    </VStack>
                    <Button label="Open RSS feed" href="/rss.xml" variant="primary" size="sm" />
                  </HStack>
                </Card>
              )}
            </VStack>
          </Layout>
        </Section>
      </VStack>
    </AstryxTheme>
  );
}
