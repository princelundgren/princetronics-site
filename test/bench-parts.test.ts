import { describe, expect, it } from 'vitest';
import { benchStops, type PartId } from '../src/lib/bench-parts';

const post = (id: string, bench?: PartId, draft = false) => ({ id, data: { bench, draft } });
const ledPost = post('led-post', 'led');
const otherLedPost = post('other-led-post', 'led');
const radioPost = post('radio-post', 'radio');
const plainPost = post('plain-post');
const ledDraft = post('led-draft', 'led', true);

describe('benchStops', () => {
  it('orders stops as on the bench and skips unclaimed parts', () => {
    expect(benchStops([radioPost, ledPost, plainPost])).toEqual([
      { part: 'led', post: ledPost },
      { part: 'radio', post: radioPost },
    ]);
    expect(benchStops([plainPost])).toEqual([]);
  });

  it('fails when two posts claim one part, naming both', () => {
    expect(() => benchStops([ledPost, otherLedPost])).toThrow(/led.*led-post.*other-led-post/);
  });

  it('lets a draft claim only a part no published post claims', () => {
    expect(benchStops([ledDraft, ledPost])).toEqual([{ part: 'led', post: ledPost }]);
    expect(benchStops([ledDraft, radioPost])).toEqual([
      { part: 'led', post: ledDraft },
      { part: 'radio', post: radioPost },
    ]);
  });
});
