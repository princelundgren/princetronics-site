import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AstryxHtml } from '../src/components/astryx/AstryxHtml';

describe('AstryxHtml', () => {
  it('returns empty output for whitespace-only HTML', () => {
    expect(renderToStaticMarkup(<AstryxHtml html={'   \n  '} />)).toBe('');
  });

  it('preserves ordered-list start, list-item id, and link id/rel attributes', () => {
    const html = renderToStaticMarkup(
      <AstryxHtml html='<ol start="3"><li id="fn-1">See <a id="ref-1" rel="nofollow" href="https://example.com">note</a></li></ol>' />,
    );
    expect(html).toContain('start="3"');
    expect(html).toContain('id="fn-1"');
    expect(html).toContain('id="ref-1"');
    expect(html).toContain('rel="nofollow"');
  });

  it('renders tables and blockquotes through Astryx components', () => {
    const html = renderToStaticMarkup(
      <AstryxHtml html="<blockquote><p>Note</p></blockquote><table><thead><tr><th>Pin</th></tr></thead><tbody><tr><td>D2</td></tr></tbody></table>" />,
    );
    expect(html).toContain('astryx-blockquote');
    expect(html).toContain('astryx-table');
    expect(html).toContain('Pin');
    expect(html).toContain('D2');
  });
});
