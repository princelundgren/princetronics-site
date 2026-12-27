import { useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CheckboxList, CheckboxListItem } from '@astryxdesign/core/CheckboxList';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { defaultThemeSlug, themes } from '../../astryx-themes';
import type { Guide } from '../../lib/schemas';
import { useThemeMode } from '../../lib/use-theme-mode';

export interface AstryxPartsListProps {
  parts: Guide['parts'];
  tools: string[];
}

const shopUrl = (whereToBuy: string) => {
  try {
    return new URL(whereToBuy).protocol === 'https:' ? whereToBuy : undefined;
  } catch {
    return undefined;
  }
};

export function AstryxPartsList({ parts, tools }: AstryxPartsListProps) {
  const [checked, setChecked] = useState<string[]>([]);
  const mode = useThemeMode();

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <Card variant="default" elevation="low" padding={5} data-parts-list="true">
        <VStack gap={4}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <HStack gap={2} align="center">
              <Icon icon="wrench" size="sm" />
              <Text weight="semibold">Bill of materials</Text>
              <Badge label={parts.length} />
            </HStack>
            <HStack gap={2} align="center">
              <Text type="supporting" color="secondary">
                {checked.length} of {parts.length} ready
              </Text>
              {checked.length > 0 && (
                <Button label="Reset" variant="ghost" size="sm" onClick={() => setChecked([])} />
              )}
            </HStack>
          </HStack>

          <CheckboxList
            label="Parts needed"
            isLabelHidden
            hasDividers
            density="balanced"
            value={checked}
            onChange={setChecked}
          >
            {parts.map((part, index) => {
              const url = part.whereToBuy ? shopUrl(part.whereToBuy) : undefined;
              const hasDetails = Boolean(part.price || part.whereToBuy);

              return (
                <CheckboxListItem
                  key={`${part.name}-${index}`}
                  value={String(index)}
                  label={part.name}
                  description={
                    hasDetails ? (
                      <Text type="supporting" color="secondary">
                        {part.price}
                        {part.price && part.whereToBuy ? ' · ' : ''}
                        {part.whereToBuy &&
                          (url ? <Link href={url}>where to buy</Link> : part.whereToBuy)}
                      </Text>
                    ) : undefined
                  }
                  endContent={<Token label={`×${part.quantity}`} size="sm" color="default" />}
                />
              );
            })}
          </CheckboxList>

          {tools.length > 0 && (
            <>
              <Divider />
              <HStack gap={2} wrap="wrap" align="center">
                <Text type="supporting" weight="semibold" color="secondary">
                  Tools
                </Text>
                {tools.map((tool) => (
                  <Token key={tool} label={tool} size="sm" color="gray" />
                ))}
              </HStack>
            </>
          )}
        </VStack>
      </Card>
    </Theme>
  );
}
