import { Fragment } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { CodeBlock } from '@astryxdesign/core/CodeBlock';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { buildThread, textToBlocks, type ThreadNode } from '../../lib/comments';
import { monthYear } from '../../lib/dates';
import type { Comment } from '../../lib/schemas';
import { AstryxTheme } from './AstryxTheme';

export interface AstryxEarlierDiscussionProps {
  comments: Comment[];
}

function CommentNodes({ nodes, depth = 0 }: { nodes: ThreadNode[]; depth?: number }) {
  return (
    <VStack gap={3} paddingInlineStart={depth > 0 ? 5 : 0}>
      {nodes.map(({ comment, replies }) => (
        <VStack key={comment.id} gap={3}>
          <article id={`comment-${comment.id}`}>
            <Card variant="muted" padding={4}>
              <VStack gap={2}>
                <Text as="p" type="supporting" color="secondary">
                  <Text weight="semibold" color="primary">
                    {comment.author}
                  </Text>{' '}
                  · <time dateTime={comment.date.toISOString()}>{monthYear(comment.date)}</time>
                </Text>
                {textToBlocks(comment.text).map((block, index) =>
                  block.kind === 'code' ? (
                    <CodeBlock key={index} code={block.text} hasCopyButton={false} hasLanguageLabel={false} width="100%" />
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
  const thread = buildThread(comments);
  if (thread.length === 0) return null;

  return (
    <AstryxTheme>
      <section aria-label="Earlier discussion">
        <VStack gap={4}>
          <Divider />
          <Heading level={2}>Earlier discussion</Heading>
          <CommentNodes nodes={thread} />
        </VStack>
      </section>
    </AstryxTheme>
  );
}
