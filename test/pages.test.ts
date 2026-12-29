import { describe, expect, it, vi } from 'vitest';
import { requireHomePage } from '../src/lib/pages';

const getEntry = vi.hoisted(() => vi.fn());
vi.mock('astro:content', () => ({ getEntry }));

const data = {
  title: 'About me',
  greeting: 'Hi, I’m',
  name: 'Robin!',
  summary: 'I build small things.',
  portrait: { src: '/portrait.jpg', width: 480, height: 480, format: 'jpg' },
  portraitAlt: 'A drawing of a robot',
};

describe('requireHomePage', () => {
  it('returns the words and the entry that holds them', async () => {
    const entry = { id: 'home', data };
    getEntry.mockResolvedValue(entry);

    const { title: _title, ...words } = data;
    expect(await requireHomePage()).toEqual({ ...words, entry });
  });

  it('names the file when it is missing', async () => {
    getEntry.mockResolvedValue(undefined);

    await expect(requireHomePage()).rejects.toThrow(/pages\/home\.md/);
  });

  it('names the file and the field that is missing', async () => {
    for (const field of ['greeting', 'name', 'summary', 'portrait', 'portraitAlt'] as const) {
      getEntry.mockResolvedValue({ id: 'home', data: { ...data, [field]: undefined } });

      await expect(requireHomePage(), field).rejects.toThrow(new RegExp(`pages/home\\.md.*\`${field}\``));
    }

    getEntry.mockResolvedValue({ id: 'home', data: { ...data, summary: '' } });
    await expect(requireHomePage(), 'empty summary').rejects.toThrow(/pages\/home\.md.*`summary`/);
  });
});
