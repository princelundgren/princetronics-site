import { useRef, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CheckboxList, CheckboxListItem } from '@astryxdesign/core/CheckboxList';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Heading } from '@astryxdesign/core/Heading';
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

/** The count beside the parts heading: how many are ticked, and `Ready to build!` once all of them are. */
export function partsTally(ready: number, total: number): string {
  return ready === total ? 'Ready to build!' : `${ready} of ${total}`;
}

/**
 * The parts to tick off and the tools. Ticks are kept only while the page is open; *Reset* clears them and moves focus
 * to the first part.
 */
export function AstryxPartsList({ parts, tools }: AstryxPartsListProps) {
  const [checked, setChecked] = useState<string[]>([]);
  const mode = useThemeMode();
  const card = useRef<HTMLDivElement>(null);
  const reset = () => {
    setChecked([]);
    // The button goes with the ticks, and would take keyboard focus to the page with it.
    card.current?.querySelector<HTMLInputElement>('input[type="checkbox"]')?.focus();
  };

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <Card
        ref={card}
        variant="transparent"
        padding={0}
        data-parts-list="true"
        data-ready={checked.length === parts.length ? 'true' : undefined}
      >
        <HStack justify="between" align="center" wrap="wrap" gap={2} data-parts-head="true">
          <Heading level={2} id="what-youll-need">
            What you’ll need
          </Heading>
          <HStack gap={1} align="center">
            <Text type="supporting" aria-live="polite">
              {partsTally(checked.length, parts.length)}
            </Text>
            {checked.length > 0 && <Button label="Reset" variant="ghost" size="sm" onClick={reset} />}
          </HStack>
        </HStack>

        <VStack gap={4} paddingInline={4} paddingBlock={3}>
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
                  label={<Text>{part.name}</Text>}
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
