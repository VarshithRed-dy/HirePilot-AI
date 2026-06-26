import { Card, List, Text, Title } from '@mantine/core';

export default function ScoreExplanation() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>How Scores Are Calculated</Title>

      <Text c="dimmed" mt="xs">
        Agents can extract requirements and evidence, but final scoring is deterministic.
      </Text>

      <List mt="md">
        <List.Item>
          Evidence Fit uses requirement importance and evidence strength.
        </List.Item>
        <List.Item>
          Must-have requirements are weighted higher than nice-to-have requirements.
        </List.Item>
        <List.Item>
          Interview Risk increases when strong evidence overlaps with known weakness memory.
        </List.Item>
        <List.Item>
          Final risk is based on the top three highest-risk areas.
        </List.Item>
      </List>
    </Card>
  );
}