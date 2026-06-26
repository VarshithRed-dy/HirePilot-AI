import { Card, SimpleGrid, Text, Title } from '@mantine/core';

const counts = [
  ['job_requirements', 5],
  ['evidence_matches', 5],
  ['risk_factors', 4],
  ['battle_plan_items', 5],
  ['mock_answers', 1],
  ['workflow_events', 11],
];

export default function LemmaStateInspector() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Lemma State Inspector</Title>
      <Text c="dimmed" mb="md">
        This shows what will become persisted Lemma-backed records in the next phase.
      </Text>

      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        {counts.map(([name, count]) => (
          <Card key={name} withBorder>
            <Text size="xs" c="dimmed">{name}</Text>
            <Text fw={800} size="xl">{count}</Text>
          </Card>
        ))}
      </SimpleGrid>
    </Card>
  );
}
