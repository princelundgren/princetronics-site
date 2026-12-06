import { Grid } from '@astryxdesign/core/Grid';
import { AstryxEntryCard, type AstryxEntryCardProps } from './AstryxEntryCard';

export interface AstryxEntryListProps {
  entries: AstryxEntryCardProps[];
}

export function AstryxEntryList({ entries }: AstryxEntryListProps) {
  return (
    <Grid columns={{ minWidth: 280, max: 3 }} gap={5} align="stretch">
      {entries.map((entry) => (
        <AstryxEntryCard key={entry.href} {...entry} />
      ))}
    </Grid>
  );
}
