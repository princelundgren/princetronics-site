import type { ReactNode } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Layout } from '@astryxdesign/core/Layout';
import { Theme } from '@astryxdesign/core/theme';
import { defaultThemeSlug, themes } from '../../astryx-themes';

export interface AstryxShellProps {
  /** `wash` paints the page background behind the content, `section` the surface colour. */
  variant?: 'section' | 'wash';
  children?: ReactNode;
}

export function AstryxShell({ variant = 'section', children }: AstryxShellProps) {
  return (
    <Theme theme={themes[defaultThemeSlug]}>
      <AppShell height="auto" variant={variant} mobileNav={false} style={{ minHeight: '100%' }}>
        <Layout height="auto" content={children} />
      </AppShell>
    </Theme>
  );
}
