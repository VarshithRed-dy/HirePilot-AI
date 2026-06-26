import { Badge, Card, Group, SimpleGrid, Text, Title } from '@mantine/core';

export default function MissionSummary() {
  return (
    <Card withBorder radius="md" p="lg">
      <Group justify="space-between" mb="md">
        <div>
          <Title order={3}>Acme AI</Title>
          <Text c="dimmed">Backend Developer</Text>
        </div>

        <Badge size="lg" variant="light">
          practice_plan_updated
        </Badge>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 4 }}>
        <div>
          <Text size="xs" c="dimmed">Decision</Text>
          <Text fw={800}>Apply</Text>
        </div>

        <div>
          <Text size="xs" c="dimmed">Evidence Fit</Text>
          <Text fw={800}>89/100</Text>
        </div>

        <div>
          <Text size="xs" c="dimmed">Interview Risk</Text>
          <Text fw={800}>Medium-High</Text>
        </div>

        <div>
          <Text size="xs" c="dimmed">Risk Score</Text>
          <Text fw={800}>68/100</Text>
        </div>
      </SimpleGrid>

      <Text mt="md">
        <b>Next Action:</b> Practice Docker Compose networking and transaction rollback before applying.
      </Text>
    </Card>
  );
}
