import { Card, List, Text, Title } from '@mantine/core';
import { seededWorkflowEvents } from '../demo/seededMission';

export default function WorkflowTrace() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Lemma Workflow Trace</Title>
      <Text c="dimmed" mb="md">
        In Phase 1 this is static. In the Lemma phase, each step becomes a real workflow event record.
      </Text>

      <List>
        {seededWorkflowEvents.map((event) => (
          <List.Item key={event}>✓ {event}</List.Item>
        ))}
      </List>
    </Card>
  );
}
