import type { ReactNode } from 'react';
import { Layout } from '@astryxdesign/core/Layout';
import { Section } from '@astryxdesign/core/Section';
import { VStack } from '@astryxdesign/core/VStack';
import { AstryxTheme } from './AstryxTheme';

export interface AstryxPageProps {
  width?: number;
  gap?: 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;
  variant?: 'section' | 'transparent' | 'muted';
  dividers?: Array<'top' | 'bottom' | 'start' | 'end'>;
  children?: ReactNode;
}

export function AstryxPage({ width = 960, gap = 6, variant = 'transparent', dividers, children }: AstryxPageProps) {
  return (
    <AstryxTheme>
      <Section variant={variant} dividers={dividers} paddingBlock={8} paddingInline={4}>
        <Layout height="auto" contentWidth={width}>
          <VStack gap={gap}>{children}</VStack>
        </Layout>
      </Section>
    </AstryxTheme>
  );
}
