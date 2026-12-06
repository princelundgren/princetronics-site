import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Text } from '@astryxdesign/core/Text';
import { AstryxTheme } from './AstryxTheme';

export interface AstryxEntryDemoProps {
  coverSrc: string;
  coverWidth: number;
  coverHeight: number;
  coverAlt: string;
  video?: string;
}

export function AstryxEntryDemo({ coverSrc, coverWidth, coverHeight, coverAlt, video }: AstryxEntryDemoProps) {
  const ratio = coverWidth > 0 && coverHeight > 0 ? Math.min(Math.max(coverWidth / coverHeight, 4 / 3), 16 / 9) : 16 / 10;

  return (
    <AstryxTheme>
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
        {video && (
          <HStack justify="between" align="center" wrap="wrap" gap={3} padding={3}>
            <Text type="supporting" color="secondary" textWrap="pretty" aria-hidden="true">
              {coverAlt}
            </Text>
            <Button
              label="Watch the video on YouTube"
              href={video}
              variant="secondary"
              size="sm"
              endContent={<Icon icon="externalLink" size="sm" />}
            />
          </HStack>
        )}
      </Card>
    </AstryxTheme>
  );
}
