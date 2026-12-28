import { describe, expect, it } from 'vitest';
import { menuItems } from '../src/lib/navigation';
import { levelOf, topicLabels, topicsOf } from '../src/lib/topics';

const posts = [{ data: { tags: ['Arduino'] } }];

describe('topics', () => {
  it('takes the topic from the tags, whatever their case', () => {
    expect(topicsOf(['arduino', 'Beginner'])).toEqual(['arduino']);
    expect(topicsOf(['Arduino', 'Raspberry Pi'])).toEqual(['raspberry-pi', 'arduino']);
    expect(topicsOf(['CI'])).toEqual(['programs']);
    expect(topicsOf([])).toEqual(['programs']);
  });

  it('reads the level tag, and none when absent', () => {
    expect(levelOf(['Arduino', 'beginner'])).toBe('Beginner');
    expect(levelOf(['Advanced', 'Beginner'])).toBe('Beginner');
    expect(levelOf(['Arduino'])).toBeUndefined();
  });

  it('joins the labels in menu order', () => {
    expect(topicLabels(['arduino', 'raspberry-pi'])).toBe('Raspberry Pi, Arduino');
  });
});

describe('menu', () => {
  it('leaves out a topic without posts', () => {
    expect(menuItems(posts).map((item) => item.label)).toEqual(['Arduino', 'About']);
  });

  it('lists every topic in menu order, with its link and short name', () => {
    const everyTopic = [{ data: { tags: ['CI'] } }, ...posts, { data: { tags: ['raspberry pi'] } }];
    expect(menuItems(everyTopic).slice(0, 3)).toEqual([
      { label: 'Raspberry Pi', shortLabel: 'Raspberry Pi', href: '/tag/raspberry-pi/' },
      { label: 'Arduino', shortLabel: 'Arduino', href: '/tag/arduino/' },
      { label: 'Programs & Technology', shortLabel: 'Programs', href: '/programs/' },
    ]);
  });

  it('marks the page itself as "page" and a post\'s topic as "true"', () => {
    expect(menuItems(posts, '/about/').find((item) => item.href === '/about/')?.current).toBe('page');
    expect(menuItems(posts, '/posts/x/', ['arduino'])[0]?.current).toBe('true');
  });
});
