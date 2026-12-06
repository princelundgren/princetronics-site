import { describe, expect, it } from 'vitest';
import { youtubeEmbedUrl } from '../src/lib/youtube';

describe('youtubeEmbedUrl', () => {
  it('converts https youtube.com/watch URLs into youtube-nocookie.com embed URLs', () => {
    expect(youtubeEmbedUrl('https://www.youtube.com/watch?v=abc123XYZ_-')).toBe(
      'https://www.youtube-nocookie.com/embed/abc123XYZ_-',
    );
    expect(youtubeEmbedUrl('https://youtube.com/watch?v=example0001&t=12s')).toBe(
      'https://www.youtube-nocookie.com/embed/example0001',
    );
  });

  it('rejects non-watch, non-https, wrong-host, and invalid video IDs', () => {
    for (const bad of [
      'http://www.youtube.com/watch?v=abc123XYZ',
      'https://youtube.com.example.com/watch?v=abc123XYZ',
      'https://www.youtube.com/playlist?list=PL123456',
      'https://www.youtube.com/watch',
      'https://www.youtube.com/watch?v=bad/id?foo=1',
      'javascript:alert(1)',
      'not a url',
      '',
    ]) {
      expect(youtubeEmbedUrl(bad), bad).toBeUndefined();
    }
  });
});
