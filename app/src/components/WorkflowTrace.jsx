import { Card, List, Text, Title } from '@mantine/core';

export default function WorkflowTrace({ workflowEvents }) {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Workflow Trace</Title>

      <Text c="dimmed" mb="md">
        In Phase 3 these are local persisted events. In the Lemma phase, each step becomes a real Lemma workflow event record.
      </Text>

      <List>
        {workflowEvents.map((event, index) => (
          <List.Item key={`${event.step}-${index}`}>
            ✓ <b>{event.step}</b> — {event.summary}
          </List.Item>
        ))}
      </List>
    </Card>
  );
}