import { useEffect, useState } from 'react';
import { Heading } from '@astryxdesign/core/Heading';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { MobileNav } from '@astryxdesign/core/MobileNav';
import { SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Theme } from '@astryxdesign/core/theme';
import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav';
import { defaultThemeSlug, themes } from '../../astryx-themes';

export interface TopNavLinkItem {
  label: string;
  href: string;
  isSelected?: boolean;
}

export interface AstryxTopNavProps {
  siteName: string;
  homeHref: string;
  navItems: TopNavLinkItem[];
}

export function AstryxTopNav({ siteName, homeHref, navItems }: AstryxTopNavProps) {
  const isCompact = useMediaQuery('(max-width: 640px)');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isCompact) setIsMenuOpen(false);
  }, [isCompact]);

  return (
    <Theme theme={themes[defaultThemeSlug]}>
      <TopNav
        label="Main"
        heading={<TopNavHeading heading={siteName} headingHref={homeHref} />}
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
          isCompact && navItems.length > 0 ? (
            <IconButton
              label="Open navigation menu"
              icon={<Icon icon="menu" />}
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(true)}
            />
          ) : undefined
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
