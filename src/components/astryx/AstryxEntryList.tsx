import { Grid } from '@astryxdesign/core/Grid';
import { AstryxEntryCard, type AstryxEntryCardProps } from './AstryxEntryCard';

export interface AstryxEntryListProps {
  entries: AstryxEntryCardProps[];
  headingLevel?: 2 | 3;
}

export function AstryxEntryList({ entries, headingLevel = 2 }: AstryxEntryListProps) {
  return (
    <Grid columns={{ minWidth: 280, max: 3 }} gap={5} align="stretch">
      {entries.map((entry) => (
        <AstryxEntryCard key={entry.href} {...entry} headingLevel={headingLevel} />
      ))}
    </Grid>
  );
}
