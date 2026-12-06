import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { AstryxPage } from './AstryxPage';

export function AstryxNotFound() {
  return (
    <AstryxPage width={680} gap={4}>
      <Heading level={1}>Page not found</Heading>
      <Text as="p" color="secondary" textWrap="pretty">
        This page doesn’t exist. Try the home page, projects or articles.
      </Text>
      <HStack gap={3} wrap="wrap">
        <Button label="Home page" href="/" variant="primary" size="md" />
        <Button label="Projects" href="/projects/" variant="secondary" size="md" />
        <Button label="Articles" href="/articles/" variant="secondary" size="md" />
      </HStack>
    </AstryxPage>
  );
}
