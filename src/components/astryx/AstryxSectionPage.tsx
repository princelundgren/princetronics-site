import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { AstryxEntryCardProps } from './AstryxEntryCard';
import { AstryxEntryList } from './AstryxEntryList';
import { AstryxPage } from './AstryxPage';

export interface AstryxSectionPageProps {
  heading: string;
  description?: string;
  entries: AstryxEntryCardProps[];
}

export function AstryxSectionPage({ heading, description, entries }: AstryxSectionPageProps) {
  return (
    <AstryxPage width={960} gap={6}>
      <VStack gap={2}>
        <Heading level={1} textWrap="balance">
          {heading}
        </Heading>
        {description && (
          <Text as="p" type="large" color="secondary" textWrap="pretty">
            {description}
          </Text>
        )}
      </VStack>
      <AstryxEntryList entries={entries} />
    </AstryxPage>
  );
}
