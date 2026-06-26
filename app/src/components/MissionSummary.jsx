import { Badge, Card, Group, SimpleGrid, Text, Title } from '@mantine/core';

export default function MissionSummary({ mission }) {
  return (
    <Card withBorder radius="md" p="lg">
      <Group justify="space-between" mb="md">
        <div>
          <Title order={3}>{mission.companyName}</Title>
          <Text c="dimmed">{mission.roleTitle}</Text>
        </div>

        <Badge size="lg" variant="light">
          {mission.status}
        </Badge>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 4 }}>
        <div>
          <Text size="xs" c="dimmed">Decision</Text>
          <Text fw={800}>{mission.decision}</Text>
        </div>

        <div>
          <Text size="xs" c="dimmed">Evidence Fit</Text>
          <Text fw={800}>{mission.evidenceFitScore}/100</Text>
        </div>

        <div>
          <Text size="xs" c="dimmed">Interview Risk</Text>
          <Text fw={800}>{mission.riskLevel}</Text>
        </div>

        <div>
          <Text size="xs" c="dimmed">Risk Score</Text>
          <Text fw={800}>{mission.riskScore}/100</Text>
        </div>
      </SimpleGrid>

      <Text mt="md">
        <b>Next Action:</b> {mission.nextAction}
      </Text>
    </Card>
  );
}