/** The parts on the front page's workbench, in the order the tour visits them. */
export const BENCH_PARTS = [
  { id: 'led', button: 'Blink it', name: 'LED' },
  { id: 'dice', button: 'Roll it', name: 'Dice' },
  { id: 'buzzer', button: 'Play it', name: 'Buzzer' },
  { id: 'sound', button: 'Clap', name: 'Sound' },
  { id: 'radio', button: 'Send it', name: '433 MHz' },
] as const;

export type PartId = (typeof BENCH_PARTS)[number]['id'];

/**
 * The posts that claim a part through `bench`, in the order of `BENCH_PARTS`. Throws naming both posts when two
 * published ones claim one part. A draft, which only a local preview passes in, gets a part no published post claims.
 */
export function benchStops<T extends { id: string; data: { bench?: PartId; draft: boolean } }>(
  posts: T[],
): { part: PartId; post: T }[] {
  return BENCH_PARTS.flatMap(({ id: part }) => {
    const claims = posts.filter(({ data }) => data.bench === part);
    const [published, other] = claims.filter(({ data }) => !data.draft);
    if (published && other) {
      throw new Error(
        `Two posts claim the bench part ${part}: ${published.id} and ${other.id}. Remove \`bench\` from one.`,
      );
    }
    const post = published ?? claims[0];
    return post ? [{ part, post }] : [];
  });
}
