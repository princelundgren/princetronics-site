import { Card } from '@astryxdesign/core/Card';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import type { Guide } from '../../lib/schemas';
import { AstryxTheme } from './AstryxTheme';

export interface AstryxPartsListProps {
  parts: Guide['parts'];
  tools: string[];
}

const shopUrl = (whereToBuy: string) => (URL.parse(whereToBuy)?.protocol === 'https:' ? whereToBuy : undefined);

export function AstryxPartsList({ parts, tools }: AstryxPartsListProps) {
  return (
    <AstryxTheme>
      <VStack gap={3} data-parts-list="true">
        <Card variant="muted" padding={4}>
          <List hasDividers density="compact" edge="flush">
            {parts.map((part, index) => {
              const url = part.whereToBuy ? shopUrl(part.whereToBuy) : undefined;
              return (
                <ListItem
                  key={`${part.name}-${index}`}
                  label={
                    <>
                      {part.name}
                      {part.price && (
                        <Text color="secondary" type="supporting">
                          {' '}
                          · {part.price}
                        </Text>
                      )}
                      {part.whereToBuy &&
                        (url ? (
                          <>
                            {' · '}
                            <Link href={url}>where to buy</Link>
                          </>
                        ) : (
                          <Text color="secondary" type="supporting">
                            {' '}
                            · {part.whereToBuy}
                          </Text>
                        ))}
                    </>
                  }
                  endContent={<Token label={String(part.quantity)} size="sm" color="default" />}
                />
              );
            })}
          </List>
        </Card>
        {tools.length > 0 && (
          <Text as="p" color="secondary">
            <Text weight="semibold" color="primary">
              Tools:
            </Text>{' '}
            {tools.join(', ')}
          </Text>
        )}
      </VStack>
    </AstryxTheme>
  );
}
