import type { ReactNode } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Layout } from '@astryxdesign/core/Layout';
import { Theme } from '@astryxdesign/core/theme';
import { defaultThemeSlug, themes } from '../../astryx-themes';

export interface AstryxShellProps {
  children?: ReactNode;
}

export function AstryxShell({ children }: AstryxShellProps) {
  return (
    <Theme theme={themes[defaultThemeSlug]}>
      <AppShell height="auto" variant="section" mobileNav={false} style={{ minHeight: '100%' }}>
        <Layout height="auto" content={children} />
      </AppShell>
    </Theme>
  );
}
