import { Card, SimpleGrid, Text, Title } from '@mantine/core';

export default function LemmaStateInspector({
  requirementsCount,
  evidenceMatchesCount,
  riskFactorsCount,
  battlePlanCount,
  mockAnswersCount,
  workflowEventsCount,
  weaknessMemoryCount,
}) {
  const counts = [
    ['job_requirements', requirementsCount],
    ['evidence_matches', evidenceMatchesCount],
    ['risk_factors', riskFactorsCount],
    ['battle_plan_items', battlePlanCount],
    ['mock_answers', mockAnswersCount],
    ['weakness_memory', weaknessMemoryCount],
    ['workflow_events', workflowEventsCount],
  ];

  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>State Inspector</Title>

      <Text c="dimmed" mb="md">
        Phase 4 uses app-level workflows and localStorage. In the Lemma phase, these become persisted Lemma-backed records.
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