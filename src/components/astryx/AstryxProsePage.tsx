import type { ReactNode } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { Code } from '@astryxdesign/core/Code';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { AstryxPage } from './AstryxPage';

export interface AstryxProsePageProps {
  title: string;
  feedUrl?: string;
  children?: ReactNode;
}

export function AstryxProsePage({ title, feedUrl, children }: AstryxProsePageProps) {
  return (
    <AstryxPage width={760} gap={5}>
      <Heading level={1}>{title}</Heading>
      <VStack gap={4}>{children}</VStack>
      {feedUrl && (
        <Card variant="muted" padding={4}>
          <Text as="p">
            Feed address:{' '}
            <Link href="/rss.xml">
              <Code>{feedUrl}</Code>
            </Link>
          </Text>
        </Card>
      )}
    </AstryxPage>
  );
}
