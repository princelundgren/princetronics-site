const VIDEO_ID_RE = /^[A-Za-z0-9_-]{6,20}$/;

/** Converts a validated YouTube watch URL into a privacy-enhanced embed URL. */
export function youtubeEmbedUrl(watchUrl: string): string | undefined {
  try {
    const parsed = new URL(watchUrl);
    if (parsed.protocol !== 'https:') return undefined;
    if (parsed.hostname !== 'www.youtube.com' && parsed.hostname !== 'youtube.com') return undefined;
    if (parsed.pathname !== '/watch') return undefined;
    const id = parsed.searchParams.get('v');
    if (!id || !VIDEO_ID_RE.test(id)) return undefined;
    return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    return undefined;
  }
}
