import { useState } from 'react';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Lightbox } from '@astryxdesign/core/Lightbox';
import { Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import { defaultThemeSlug, themes } from '../../astryx-themes';
import { useThemeMode } from '../../lib/theme-mode';

export interface AstryxEntryDemoProps {
  coverSrc: string;
  coverWidth: number;
  coverHeight: number;
  coverAlt: string;
  video?: string;
}

export function AstryxEntryDemo({ coverSrc, coverWidth, coverHeight, coverAlt, video }: AstryxEntryDemoProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mode] = useThemeMode();
  const ratio = coverWidth > 0 && coverHeight > 0 ? Math.min(Math.max(coverWidth / coverHeight, 4 / 3), 16 / 9) : 16 / 10;

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <Card variant="default" elevation="low" padding={0} data-entry-demo="true">
        <AspectRatio ratio={ratio} fit="cover">
          <img
            src={coverSrc}
            alt={coverAlt}
            width={coverWidth}
            height={coverHeight}
            decoding="async"
          />
        </AspectRatio>
        <HStack justify="between" align="center" wrap="wrap" gap={3} padding={3}>
          <Text type="supporting" color="secondary" textWrap="pretty" aria-hidden="true">
            {coverAlt}
          </Text>
          <HStack gap={2} wrap="wrap">
            <Button
              label="Inspect photo"
              variant="ghost"
              size="sm"
              onClick={() => setLightboxOpen(true)}
            />
            {video && (
              <Button
                label="Watch the video on YouTube"
                href={video}
                variant="secondary"
                size="sm"
                endContent={<Icon icon="externalLink" size="sm" />}
              />
            )}
          </HStack>
        </HStack>
      </Card>
      <Lightbox
        isOpen={lightboxOpen}
        onOpenChange={setLightboxOpen}
        hasZoom
        media={{ src: coverSrc, alt: coverAlt, caption: coverAlt, type: 'image' }}
      />
    </Theme>
  );
}
