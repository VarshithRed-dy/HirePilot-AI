import { Badge, Card, Grid, Text, Title } from '@mantine/core';

export default function EvidenceRiskContrast() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Evidence Fit ≠ Interview Readiness</Title>
      <Text c="dimmed" mb="md">
        A candidate can have strong project evidence and still fail if they cannot explain it under pressure.
      </Text>

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card withBorder radius="md">
            <Badge color="green" mb="sm">Evidence Fit: Strong</Badge>
            <Text fw={700}>Docker Compose</Text>
            <Text size="sm" c="dimmed">
              Inventory System used Docker Compose with backend, frontend, PostgreSQL, and nginx.
            </Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card withBorder radius="md">
            <Badge color="orange" mb="sm">Interview Risk: High</Badge>
            <Text fw={700}>Hidden explanation risk</Text>
            <Text size="sm" c="dimmed">
              The weak mock answer missed service discovery, internal Docker networking,
              and localhost vs container hostname.
            </Text>
          </Card>
        </Grid.Col>
      </Grid>
    </Card>
  );
}
