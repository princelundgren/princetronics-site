import type { ReactNode } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { HStack } from '@astryxdesign/core/HStack';
import { Layout } from '@astryxdesign/core/Layout';
import { Link } from '@astryxdesign/core/Link';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import { VStack } from '@astryxdesign/core/VStack';
import { defaultThemeSlug, themes } from '../../astryx-themes';

export interface AstryxShellProps {
  children?: ReactNode;
}

export function AstryxShell({ children }: AstryxShellProps) {
  return (
    <Theme theme={themes[defaultThemeSlug]}>
      <AppShell height="auto" variant="section" mobileNav={false}>
        <Layout
          height="auto"
          content={children}
          footer={
            <footer>
              <Section variant="section" dividers={['top']} padding={0}>
                <Layout height="auto" contentWidth={960}>
                  <VStack gap={3} paddingBlock={6} paddingInline={4}>
                    <nav aria-label="Footer">
                      <HStack gap={5} wrap="wrap">
                        <Link href="/follow/" color="secondary" type="supporting">
                          Follow
                        </Link>
                        <Link href="/rss.xml" color="secondary" type="supporting">
                          RSS
                        </Link>
                        <Link href="/about/" color="secondary" type="supporting">
                          About
                        </Link>
                      </HStack>
                    </nav>
                    <Text color="secondary" type="supporting">
                      PrinceTronics
                    </Text>
                  </VStack>
                </Layout>
              </Section>
            </footer>
          }
        />
      </AppShell>
    </Theme>
  );
}
