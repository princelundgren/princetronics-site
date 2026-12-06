import { describe, expect, it, vi } from 'vitest';
import { bindArticleLightbox, isImageHref } from '../src/components/astryx/AstryxPageLightbox';

describe('isImageHref', () => {
  it('matches http(s) and relative image paths including uppercase and query strings', () => {
    expect(isImageHref('/uploads/2020/01/sample-photo.jpg')).toBe(true);
    expect(isImageHref('/images/diagram.PNG?v=2')).toBe(true);
    expect(isImageHref('https://example.com/photo.webp#top')).toBe(true);
    expect(isImageHref('/animation.gif')).toBe(true);
  });

  it('rejects non-image page links, non-http(s) schemes, and malformed URLs', () => {
    expect(isImageHref('/projects/read-433mhz-codes/')).toBe(false);
    expect(isImageHref('https://www.youtube.com/watch?v=abc123')).toBe(false);
    expect(isImageHref('javascript:alert(1)//.jpg')).toBe(false);
    expect(isImageHref('data:image/png;base64,abc.png')).toBe(false);
    expect(isImageHref('mailto:user@example.png')).toBe(false);
    expect(isImageHref('http://[::1')).toBe(false);
  });
});

interface FakeAttrMap {
  [key: string]: string;
}

class FakeElement {
  tagName: string;
  attrs: FakeAttrMap;
  style: { cursor: string } = { cursor: '' };
  parent: FakeElement | null = null;
  children: FakeElement[] = [];
  listeners = new Map<string, Set<(event: unknown) => void>>();

  constructor(tagName: string, attrs: FakeAttrMap = {}) {
    this.tagName = tagName.toUpperCase();
    this.attrs = { ...attrs };
  }

  get alt() {
    return this.attrs.alt ?? '';
  }

  get currentSrc() {
    return this.attrs.src ?? '';
  }

  set tabIndex(value: number) {
    this.attrs.tabindex = String(value);
  }

  append(...nodes: FakeElement[]) {
    for (const node of nodes) {
      node.parent = this;
      this.children.push(node);
    }
    return this;
  }

  getAttribute(name: string) {
    return this.attrs[name] ?? null;
  }

  hasAttribute(name: string) {
    return name in this.attrs;
  }

  setAttribute(name: string, value: string) {
    this.attrs[name] = value;
  }

  removeAttribute(name: string) {
    delete this.attrs[name];
  }

  matchesSelector(selector: string): boolean {
    return selector.split(',').some((raw) => {
      const part = raw.trim();
      if (part === 'img') return this.tagName === 'IMG';
      if (part === 'a[href]') return this.tagName === 'A' && 'href' in this.attrs;
      if (part === '.astryx-avatar') return (this.attrs.class ?? '').split(/\s+/).includes('astryx-avatar');
      if (part === '[data-lightbox-media]') return 'data-lightbox-media' in this.attrs;
      if (part === '[role="dialog"]') return this.attrs.role === 'dialog';
      if (part === '[aria-hidden="true"]') return this.attrs['aria-hidden'] === 'true';
      return false;
    });
  }

  closest(selector: string): FakeElement | null {
    let cur: FakeElement | null = this;
    while (cur) {
      if (cur.matchesSelector(selector)) return cur;
      cur = cur.parent;
    }
    return null;
  }

  querySelectorAll(selector: string): FakeElement[] {
    const out: FakeElement[] = [];
    const walk = (node: FakeElement) => {
      for (const child of node.children) {
        if (child.matchesSelector(selector)) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }

  addEventListener(type: string, fn: (event: unknown) => void) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(fn);
  }

  removeEventListener(type: string, fn: (event: unknown) => void) {
    this.listeners.get(type)?.delete(fn);
  }

  dispatch(type: string, event: Record<string, unknown>) {
    for (const fn of this.listeners.get(type) ?? []) fn(event);
  }
}

describe('bindArticleLightbox', () => {
  it('collects gallery images, skips excluded/non-image targets, handles click/keyboard, and cleans up', () => {
    const prevElement = globalThis.Element;
    // Let `event.target instanceof Element` match FakeElement in the node test environment.
    globalThis.Element = FakeElement as unknown as typeof Element;

    try {
      const article = new FakeElement('article');
      const bareImg = new FakeElement('img', { src: '/cover.webp', alt: 'Cover board' });
      const unnamedImg = new FakeElement('img', { src: '/diagram.png', alt: '' });
      const fullImg = new FakeElement('img', { src: '/thumb.jpg', alt: 'Wiring' });
      const imageAnchor = new FakeElement('a', { href: '/full-wiring.jpg' }).append(fullImg);
      const pageAnchorImg = new FakeElement('img', { src: '/badge.png', alt: 'External' });
      const pageAnchor = new FakeElement('a', { href: '/projects/read-433mhz-codes/' }).append(pageAnchorImg);
      const hiddenImg = new FakeElement('img', { src: '/decor.png', alt: '' });
      const hiddenWrap = new FakeElement('div', { 'aria-hidden': 'true' }).append(hiddenImg);
      const avatarImg = new FakeElement('img', { src: '/avatar.png', alt: 'Author' });
      const avatarWrap = new FakeElement('div', { class: 'astryx-avatar' }).append(avatarImg);

      article.append(bareImg, unnamedImg, imageAnchor, pageAnchor, hiddenWrap, avatarWrap);

      const onOpen = vi.fn();
      const { items, cleanup } = bindArticleLightbox(
        article as unknown as HTMLElement,
        'https://example.com',
        onOpen,
      );

      expect(items).toEqual([
        { src: '/cover.webp', alt: 'Cover board', caption: 'Cover board', type: 'image' },
        { src: '/diagram.png', alt: '', caption: undefined, type: 'image' },
        { src: '/full-wiring.jpg', alt: 'Wiring', caption: 'Wiring', type: 'image' },
      ]);

      expect(bareImg.style.cursor).toBe('zoom-in');
      expect(bareImg.getAttribute('role')).toBe('button');
      expect(bareImg.getAttribute('aria-label')).toBe('Inspect image: Cover board');
      expect(unnamedImg.getAttribute('aria-label')).toBe('Inspect image');
      expect(imageAnchor.getAttribute('aria-haspopup')).toBe('dialog');
      expect(hiddenImg.hasAttribute('tabindex')).toBe(false);
      expect(avatarImg.hasAttribute('tabindex')).toBe(false);

      // Primary click opens lightbox and prevents default navigation on image anchor.
      const clickPrevent = vi.fn();
      article.dispatch('click', { target: fullImg, button: 0, preventDefault: clickPrevent });
      expect(onOpen).toHaveBeenCalledWith(2);
      expect(clickPrevent).toHaveBeenCalledOnce();

      // Modifier click passes through without opening lightbox.
      const modPrevent = vi.fn();
      article.dispatch('click', { target: fullImg, button: 0, metaKey: true, preventDefault: modPrevent });
      expect(onOpen).toHaveBeenCalledTimes(1);
      expect(modPrevent).not.toHaveBeenCalled();

      // Non-image link passes through without opening lightbox.
      const pagePrevent = vi.fn();
      article.dispatch('click', { target: pageAnchorImg, button: 0, preventDefault: pagePrevent });
      expect(onOpen).toHaveBeenCalledTimes(1);
      expect(pagePrevent).not.toHaveBeenCalled();

      // Keyboard Enter opens bare image trigger; modified keys pass through.
      const modKeyPrevent = vi.fn();
      article.dispatch('keydown', { target: bareImg, key: ' ', altKey: true, preventDefault: modKeyPrevent });
      expect(onOpen).toHaveBeenCalledTimes(1);
      expect(modKeyPrevent).not.toHaveBeenCalled();

      const keyPrevent = vi.fn();
      article.dispatch('keydown', { target: bareImg, key: 'Enter', preventDefault: keyPrevent });
      expect(onOpen).toHaveBeenLastCalledWith(0);
      expect(keyPrevent).toHaveBeenCalledOnce();

      // Cleanup removes mutated attributes and listeners.
      cleanup();
      expect(bareImg.style.cursor).toBe('');
      expect(bareImg.hasAttribute('role')).toBe(false);
      expect(bareImg.hasAttribute('aria-label')).toBe(false);
      expect(imageAnchor.hasAttribute('aria-haspopup')).toBe(false);
      article.dispatch('click', { target: bareImg, button: 0, preventDefault: vi.fn() });
      expect(onOpen).toHaveBeenCalledTimes(2);
    } finally {
      globalThis.Element = prevElement;
    }
  });
});
