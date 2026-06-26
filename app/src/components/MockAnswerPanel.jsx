import { Badge, Card, Group, List, Stack, Text, Title } from '@mantine/core';
import { seededMockFeedback } from '../demo/seededMission';

export default function MockAnswerPanel() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Mock Answer Feedback</Title>

      <Text fw={700} mt="md">Question</Text>
      <Text>{seededMockFeedback.question}</Text>

      <Text fw={700} mt="md">Weak Answer Submitted</Text>
      <Text c="dimmed">“{seededMockFeedback.weakAnswer}”</Text>

      <Group mt="md">
        <Badge>Clarity: {seededMockFeedback.clarityScore}/10</Badge>
        <Badge>Technical: {seededMockFeedback.technicalScore}/10</Badge>
        <Badge>Specificity: {seededMockFeedback.specificityScore}/10</Badge>
      </Group>

      <Stack mt="md">
        <div>
          <Text fw={700}>Missing Points</Text>
          <List>
            {seededMockFeedback.missingPoints.map((point) => (
              <List.Item key={point}>{point}</List.Item>
            ))}
          </List>
        </div>

        <div>
          <Text fw={700}>Improved Answer</Text>
          <Text c="dimmed">{seededMockFeedback.improvedAnswer}</Text>
        </div>

        <div>
          <Text fw={700}>Likely Follow-ups</Text>
          <List>
            {seededMockFeedback.likelyFollowups.map((question) => (
              <List.Item key={question}>{question}</List.Item>
            ))}
          </List>
        </div>
      </Stack>
    </Card>
  );
}
