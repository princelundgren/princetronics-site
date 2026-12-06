import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { VStack } from '@astryxdesign/core/VStack';

export interface AstryxEntryDemoProps {
  coverSrc: string;
  coverWidth: number;
  coverHeight: number;
  coverAlt: string;
  video?: string;
}

export function AstryxEntryDemo({ coverSrc, coverWidth, coverHeight, coverAlt, video }: AstryxEntryDemoProps) {
  const image = (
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
  );

  return (
    <VStack gap={3} data-entry-demo="true">
      {video ? (
        <>
          <Link href={video} label="Watch the video on YouTube" display="block">
            {image}
          </Link>
          <HStack>
            <Button
              label="Watch the video on YouTube"
              href={video}
              variant="secondary"
              size="sm"
              endContent={<Icon icon="externalLink" size="sm" />}
            />
          </HStack>
        </>
      ) : (
        image
      )}
    </VStack>
  );
}
