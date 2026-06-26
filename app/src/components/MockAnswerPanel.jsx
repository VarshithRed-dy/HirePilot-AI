import { Badge, Button, Card, Group, List, Stack, Text, Textarea, Title } from '@mantine/core';
import { useState } from 'react';

const defaultWeakAnswer =
  'Docker Compose helps run backend, frontend, and database together.';

export default function MockAnswerPanel({ feedback, onSubmitMockAnswer }) {
  const [answerText, setAnswerText] = useState(defaultWeakAnswer);

  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Mock Answer Feedback</Title>

      <Text fw={700} mt="md">
        Question
      </Text>
      <Text>
        Explain how Docker Compose networking works in your Inventory System.
      </Text>

      <Textarea
        mt="md"
        label="Mock Answer"
        value={answerText}
        onChange={(event) => setAnswerText(event.currentTarget.value)}
        minRows={4}
      />

      <Button mt="md" onClick={() => onSubmitMockAnswer(answerText)}>
        Submit Mock Answer
      </Button>

      {feedback && (
        <Stack mt="lg">
          <Group>
            <Badge>Clarity: {feedback.clarityScore}/10</Badge>
            <Badge>Technical: {feedback.technicalScore}/10</Badge>
            <Badge>Specificity: {feedback.specificityScore}/10</Badge>
          </Group>

          <div>
            <Text fw={700}>Missing Points</Text>
            <List>
              {feedback.missingPoints.map((point) => (
                <List.Item key={point}>{point}</List.Item>
              ))}
            </List>
          </div>

          <div>
            <Text fw={700}>Improved Answer</Text>
            <Text c="dimmed">{feedback.improvedAnswer}</Text>
          </div>

          <div>
            <Text fw={700}>Likely Follow-ups</Text>
            <List>
              {feedback.likelyFollowups.map((question) => (
                <List.Item key={question}>{question}</List.Item>
              ))}
            </List>
          </div>
        </Stack>
      )}
    </Card>
  );
}