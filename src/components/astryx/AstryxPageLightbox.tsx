import { useEffect, useState } from 'react';
import { Lightbox, type LightboxMedia } from '@astryxdesign/core/Lightbox';
import { Theme } from '@astryxdesign/core/theme';
import { defaultThemeSlug, themes } from '../../astryx-themes';
import { useThemeMode } from '../../lib/use-theme-mode';

const IMAGE_PATH_RE = /\.(jpe?g|png|gif|webp|avif|svg)$/i;
const SKIP_ANCESTOR_SELECTOR = '[data-lightbox-media], [role="dialog"], .astryx-avatar, [aria-hidden="true"]';

export function isImageHref(href: string, baseOrigin = 'https://example.invalid'): boolean {
  try {
    const url = new URL(href, baseOrigin);
    return (url.protocol === 'http:' || url.protocol === 'https:') && IMAGE_PATH_RE.test(url.pathname);
  } catch {
    return false;
  }
}

export interface BoundLightboxGallery {
  items: LightboxMedia[];
  cleanup: () => void;
}

export function bindArticleLightbox(
  article: HTMLElement,
  origin: string,
  onOpen: (index: number) => void,
): BoundLightboxGallery {
  const items: LightboxMedia[] = [];
  const triggerIndex = new Map<Element, number>();
  const cleanups: Array<() => void> = [];

  for (const img of article.querySelectorAll('img')) {
    if (img.closest(SKIP_ANCESTOR_SELECTOR)) continue;

    const anchor = img.closest<HTMLAnchorElement>('a[href]');
    const anchorHref = anchor?.getAttribute('href') ?? '';
    if (anchor && !isImageHref(anchorHref, origin)) continue;

    const src = anchor ? anchorHref : (img.currentSrc || img.getAttribute('src') || '');
    if (!src) continue;

    const itemIndex = items.length;
    const alt = img.alt || '';
    items.push({ src, alt, caption: alt || undefined, type: 'image' });

    const trigger = anchor ?? img;
    triggerIndex.set(trigger, itemIndex);
    triggerIndex.set(img, itemIndex);

    const prevCursor = img.style.cursor;
    img.style.cursor = 'zoom-in';

    if (!anchor) {
      const hadTabIndex = img.hasAttribute('tabindex');
      const hadRole = img.hasAttribute('role');
      const hadPopup = img.hasAttribute('aria-haspopup');
      const hadLabel = img.hasAttribute('aria-label');
      if (!hadTabIndex) img.tabIndex = 0;
      if (!hadRole) img.setAttribute('role', 'button');
      if (!hadPopup) img.setAttribute('aria-haspopup', 'dialog');
      if (!hadLabel) img.setAttribute('aria-label', alt ? `Inspect image: ${alt}` : 'Inspect image');
      cleanups.push(() => {
        img.style.cursor = prevCursor;
        if (!hadTabIndex) img.removeAttribute('tabindex');
        if (!hadRole) img.removeAttribute('role');
        if (!hadPopup) img.removeAttribute('aria-haspopup');
        if (!hadLabel) img.removeAttribute('aria-label');
      });
    } else {
      const hadPopup = anchor.hasAttribute('aria-haspopup');
      if (!hadPopup) anchor.setAttribute('aria-haspopup', 'dialog');
      cleanups.push(() => {
        img.style.cursor = prevCursor;
        if (!hadPopup) anchor.removeAttribute('aria-haspopup');
      });
    }
  }

  if (items.length === 0) {
    return { items, cleanup: () => {} };
  }

  const handleClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const matched = target.closest('img') ?? target.closest('a[href]');
    if (!matched) return;
    const idx = triggerIndex.get(matched);
    if (idx === undefined) return;
    event.preventDefault();
    onOpen(idx);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.tagName !== 'IMG') return;
    const idx = triggerIndex.get(target);
    if (idx === undefined) return;
    event.preventDefault();
    onOpen(idx);
  };

  article.addEventListener('click', handleClick);
  article.addEventListener('keydown', handleKeyDown);

  return {
    items,
    cleanup: () => {
      article.removeEventListener('click', handleClick);
      article.removeEventListener('keydown', handleKeyDown);
      for (const cleanup of cleanups) cleanup();
    },
  };
}

export function AstryxPageLightbox() {
  const mode = useThemeMode();
  const [media, setMedia] = useState<LightboxMedia[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>('article');
    if (!article) return;

    const bound = bindArticleLightbox(article, window.location.origin, (idx) => {
      setIndex(idx);
      setIsOpen(true);
    });
    setMedia(bound.items);
    return bound.cleanup;
  }, []);

  if (media.length === 0) return null;

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <Lightbox
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        index={index}
        onIndexChange={setIndex}
        media={media}
        hasZoom
      />
    </Theme>
  );
}
