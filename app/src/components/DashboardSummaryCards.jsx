import { Card, Group, SimpleGrid, Text, Title } from '@mantine/core';

function average(values) {
  const valid = values.filter((value) => Number.isFinite(Number(value)));
  if (valid.length === 0) return 0;

  return Math.round(
    valid.reduce((sum, value) => sum + Number(value), 0) / valid.length
  );
}

export default function DashboardSummaryCards({ missions }) {
  const total = missions.length;

  const avgEvidenceFit = average(missions.map((mission) => mission.evidenceFitScore));
  const avgRisk = average(missions.map((mission) => mission.interviewRiskScore));

  const highRisk = missions.filter(
    (mission) => Number(mission.interviewRiskScore) >= 45
  ).length;

  const readyToApply = missions.filter(
    (mission) =>
      mission.decision === 'Ready to Apply' ||
      mission.status === 'ready_to_apply'|| 
      mission.decision === 'Apply'
  ).length;

  const cards = [
    { label: 'Total Missions', value: total },
    { label: 'Average Evidence Fit', value: `${avgEvidenceFit}/100` },
    { label: 'Average Interview Risk', value: `${avgRisk}/100` },
    { label: 'High-Risk Missions', value: highRisk },
    { label: 'Ready to Apply', value: readyToApply },
  ];

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 5 }} spacing="md">
      {cards.map((card) => (
        <Card key={card.label} withBorder radius="md" padding="md">
          <Text size="sm" c="dimmed">
            {card.label}
          </Text>
          <Group justify="space-between" align="end" mt="xs">
            <Title order={3}>{card.value}</Title>
          </Group>
        </Card>
      ))}
    </SimpleGrid>
  );
}