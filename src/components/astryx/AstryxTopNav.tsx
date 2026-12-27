import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { MobileNav } from '@astryxdesign/core/MobileNav';
import { SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Theme } from '@astryxdesign/core/theme';
import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav';
import { defaultThemeSlug, themes } from '../../astryx-themes';
import { useThemeMode } from '../../lib/theme-mode';

export interface TopNavLinkItem {
  label: string;
  href: string;
  isSelected?: boolean;
}

export interface AstryxTopNavProps {
  siteName: string;
  logoSrc: string;
  homeHref: string;
  navItems: TopNavLinkItem[];
}

export function AstryxTopNav({ siteName, logoSrc, homeHref, navItems }: AstryxTopNavProps) {
  const isCompact = useMediaQuery('(max-width: 640px)');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mode, setMode, effectiveScheme] = useThemeMode();

  useEffect(() => {
    if (!isCompact) setIsMenuOpen(false);
  }, [isCompact]);

  const toggleTheme = () => {
    setMode(effectiveScheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <TopNav
        label="Main"
        heading={<TopNavHeading logo={<img src={logoSrc} alt={siteName} width={187} height={40} />} headingHref={homeHref} />}
        startContent={
          !isCompact && navItems.length > 0 ? (
            <>
              {navItems.map((item) => (
                <TopNavItem key={item.href} label={item.label} href={item.href} isSelected={item.isSelected} />
              ))}
            </>
          ) : undefined
        }
        endContent={
          <HStack gap={2} align="center">
            <Button
              label={effectiveScheme === 'dark' ? 'Light mode' : 'Dark mode'}
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
            />
            {isCompact && navItems.length > 0 && (
              <IconButton
                label="Open navigation menu"
                icon={<Icon icon="menu" />}
                variant="ghost"
                size="sm"
                onClick={() => setIsMenuOpen(true)}
              />
            )}
          </HStack>
        }
      />
      {isCompact && navItems.length > 0 && (
        <MobileNav
          isOpen={isMenuOpen}
          onOpenChange={setIsMenuOpen}
          label="Mobile navigation"
          header={<Heading level={2}>{siteName}</Heading>}
        >
          <SideNavSection title="Navigation">
            {navItems.map((item) => (
              <SideNavItem key={item.href} label={item.label} href={item.href} isSelected={item.isSelected} />
            ))}
          </SideNavSection>
        </MobileNav>
      )}
    </Theme>
  );
}
