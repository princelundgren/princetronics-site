import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Layout } from '@astryxdesign/core/Layout';
import { Section } from '@astryxdesign/core/Section';
import { VStack } from '@astryxdesign/core/VStack';
import { AstryxTheme } from './AstryxTheme';

export function AstryxNotFound() {
  return (
    <AstryxTheme>
      <Section variant="section" padding={0}>
        <Layout height="auto" contentWidth={680}>
          <VStack paddingBlock={10} paddingInline={4}>
            <EmptyState
              title="Page not found"
              description="This page doesn’t exist. Try the home page, projects, or articles."
              headingLevel={1}
              actions={
                <>
                  <Button label="Home page" href="/" variant="primary" size="md" />
                  <Button label="Projects" href="/projects/" variant="secondary" size="md" />
                  <Button label="Articles" href="/articles/" variant="secondary" size="md" />
                </>
              }
            />
          </VStack>
        </Layout>
      </Section>
    </AstryxTheme>
  );
}
