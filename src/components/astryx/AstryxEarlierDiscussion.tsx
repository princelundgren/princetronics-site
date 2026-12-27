import { Fragment } from 'react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { CodeBlock } from '@astryxdesign/core/CodeBlock';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import { VStack } from '@astryxdesign/core/VStack';
import { defaultThemeSlug, themes } from '../../astryx-themes';
import { buildThread, textToBlocks, type ThreadNode } from '../../lib/comments';
import { monthYear } from '../../lib/dates';
import type { Comment } from '../../lib/schemas';
import { useThemeMode } from '../../lib/use-theme-mode';

export interface AstryxEarlierDiscussionProps {
  comments: Comment[];
}

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

function CommentNodes({ nodes, depth = 0 }: { nodes: ThreadNode[]; depth?: number }) {
  return (
    <VStack gap={3} paddingInlineStart={depth > 0 ? 5 : 0}>
      {nodes.map(({ comment, replies }) => (
        <VStack key={comment.id} gap={3}>
          <article id={`comment-${comment.id}`}>
            <Card variant="default" padding={4}>
              <VStack gap={3}>
                <HStack gap={3} align="center">
                  <Avatar name={comment.author} size="sm" />
                  <VStack gap={0}>
                    <Text weight="semibold" color="primary">
                      {comment.author}
                    </Text>
                    <Text as="p" type="supporting" color="secondary">
                      <time dateTime={comment.date.toISOString()}>{monthYear(comment.date)}</time>
                    </Text>
                  </VStack>
                </HStack>
                {textToBlocks(comment.text).map((block, index) =>
                  block.kind === 'code' ? (
                    <CodeBlock
                      key={index}
                      code={block.text}
                      hasCopyButton={false}
                      hasLanguageLabel={false}
                      width="100%"
                    />
                  ) : (
                    <Text key={index} as="p" textWrap="pretty">
                      {block.text.split('\n').map((line, lineIndex) => (
                        <Fragment key={lineIndex}>
                          {lineIndex > 0 && <br />}
                          {line}
                        </Fragment>
                      ))}
                    </Text>
                  ),
                )}
              </VStack>
            </Card>
          </article>
          {replies.length > 0 && <CommentNodes nodes={replies} depth={depth + 1} />}
        </VStack>
      ))}
    </VStack>
  );
}

export function AstryxEarlierDiscussion({ comments }: AstryxEarlierDiscussionProps) {
  const mode = useThemeMode();
  const thread = buildThread(comments.map((comment) => ({ ...comment, date: toDate(comment.date) })));
  if (thread.length === 0) return null;

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <section aria-label="Earlier discussion">
        <Collapsible
          defaultIsOpen={true}
          trigger={
            <HStack gap={2} align="center">
              <Heading level={3} accessibilityLevel={2}>
                Earlier discussion
              </Heading>
              <Badge label={comments.length} />
            </HStack>
          }
        >
          <VStack gap={3} paddingBlockStart={3}>
            <CommentNodes nodes={thread} />
          </VStack>
        </Collapsible>
      </section>
    </Theme>
  );
}
