import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { VStack } from '@astryxdesign/core/VStack';
import { AstryxTheme } from './AstryxTheme';

export interface AstryxEntryDemoProps {
  coverSrc: string;
  coverWidth: number;
  coverHeight: number;
  coverAlt: string;
  video?: string;
}

export function AstryxEntryDemo({ coverSrc, coverWidth, coverHeight, coverAlt, video }: AstryxEntryDemoProps) {
  return (
    <AstryxTheme>
      <VStack gap={3} data-entry-demo="true">
        <img
          src={coverSrc}
          alt={coverAlt}
          width={coverWidth}
          height={coverHeight}
          decoding="async"
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: 'var(--radius-container)',
            display: 'block',
          }}
        />
        {video && (
          <HStack>
            <Button
              label="Watch the video on YouTube"
              href={video}
              variant="secondary"
              size="sm"
              endContent={<Icon icon="externalLink" size="sm" />}
            />
          </HStack>
        )}
      </VStack>
    </AstryxTheme>
  );
}
