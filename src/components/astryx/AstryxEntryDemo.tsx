import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Card } from '@astryxdesign/core/Card';
import { youtubeEmbedUrl } from '../../lib/youtube';
import { AstryxTheme } from './AstryxTheme';

export interface AstryxEntryDemoProps {
  coverSrc: string;
  coverWidth: number;
  coverHeight: number;
  coverAlt: string;
  video?: string;
}

export function AstryxEntryDemo({ coverSrc, coverWidth, coverHeight, coverAlt, video }: AstryxEntryDemoProps) {
  const embedUrl = video ? youtubeEmbedUrl(video) : undefined;
  const ratio = coverWidth > 0 && coverHeight > 0 ? Math.min(Math.max(coverWidth / coverHeight, 4 / 3), 16 / 9) : 16 / 10;

  return (
    <AstryxTheme>
      <Card variant="default" elevation="low" padding={0} data-entry-demo="true">
        {embedUrl ? (
          <AspectRatio ratio={16 / 9} fit="cover">
            <iframe
              src={embedUrl}
              title={coverAlt}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{ border: 0 }}
            />
          </AspectRatio>
        ) : (
          <AspectRatio ratio={ratio} fit="cover">
            <img
              src={coverSrc}
              alt={coverAlt}
              width={coverWidth}
              height={coverHeight}
              decoding="async"
            />
          </AspectRatio>
        )}
      </Card>
    </AstryxTheme>
  );
}
