import { Card, SimpleGrid, Text, Title } from '@mantine/core';

export default function LemmaStateInspector({
  mockAnswersCount,
  workflowEventsCount,
  weaknessMemoryCount,
}) {
  const counts = [
    ['job_requirements', 5],
    ['evidence_matches', 5],
    ['risk_factors', 4],
    ['battle_plan_items', 5],
    ['mock_answers', mockAnswersCount],
    ['weakness_memory', weaknessMemoryCount],
    ['workflow_events', workflowEventsCount],
  ];

  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>State Inspector</Title>

      <Text c="dimmed" mb="md">
        Phase 3 uses localStorage. In the next Lemma phase, these become persisted Lemma-backed records.
      </Text>

      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        {counts.map(([name, count]) => (
          <Card key={name} withBorder>
            <Text size="xs" c="dimmed">
              {name}
            </Text>
            <Text fw={800} size="xl">
              {count}
            </Text>
          </Card>
        ))}
      </SimpleGrid>
    </Card>
  );
}