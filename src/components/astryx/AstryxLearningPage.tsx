import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { AstryxPage } from './AstryxPage';

export interface LearningItem {
  title: string;
  url: string;
  topic: string;
  type: 'guide' | 'open-source' | 'course';
  why: string;
}

export interface AstryxLearningPageProps {
  items: LearningItem[];
}

const typeLabels: Record<LearningItem['type'], string> = {
  guide: 'Guide',
  'open-source': 'Open source',
  course: 'Course',
};

export function AstryxLearningPage({ items }: AstryxLearningPageProps) {
  const topics = [...new Set(items.map((item) => item.topic))].sort((a, b) => a.localeCompare(b));

  return (
    <AstryxPage width={760} gap={6}>
      <VStack gap={2}>
        <Heading level={1} type="display-2">
          Learning
        </Heading>
        <Text as="p" type="large" color="secondary" textWrap="pretty">
          Guides, open-source projects and courses worth your time.
        </Text>
      </VStack>
      {items.length === 0 ? (
        <Text as="p" color="secondary">
          Nothing on the list yet.
        </Text>
      ) : (
        topics.map((topic) => (
          <section key={topic}>
            <VStack gap={3}>
              <Heading level={2}>{topic}</Heading>
              <List hasDividers edge="flush">
                {items
                  .filter((item) => item.topic === topic)
                  .map((item) => (
                    <ListItem
                      key={item.url}
                      label={<Link href={item.url}>{item.title}</Link>}
                      description={
                        <Text type="supporting" color="secondary">
                          {item.why}
                        </Text>
                      }
                      endContent={<Token label={typeLabels[item.type]} size="sm" color="gray" />}
                    />
                  ))}
              </List>
            </VStack>
          </section>
        ))
      )}
    </AstryxPage>
  );
}
