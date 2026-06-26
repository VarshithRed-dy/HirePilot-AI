import { Button, Card, Group, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <div>
          <Title order={2}>HirePilot AI</Title>
          <Text c="dimmed">
            Turn every job description into an interview-readiness mission.
          </Text>
        </div>

        <Button component={Link} to="/missions/new">
          Create Job Mission
        </Button>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 4 }}>
        <Card withBorder>
          <Text size="xs" c="dimmed">Total Missions</Text>
          <Text fw={800} size="xl">1</Text>
        </Card>
        <Card withBorder>
          <Text size="xs" c="dimmed">High Interview Risk</Text>
          <Text fw={800} size="xl">1</Text>
        </Card>
        <Card withBorder>
          <Text size="xs" c="dimmed">Practice Updated</Text>
          <Text fw={800} size="xl">1</Text>
        </Card>
        <Card withBorder>
          <Text size="xs" c="dimmed">Top Weak Area</Text>
          <Text fw={800}>Docker</Text>
        </Card>
      </SimpleGrid>

      <Card withBorder>
        <Title order={4} mb="md">Recent Missions</Title>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Company</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Evidence Fit</Table.Th>
              <Table.Th>Interview Risk</Table.Th>
              <Table.Th>Next Action</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            <Table.Tr>
              <Table.Td>Acme AI</Table.Td>
              <Table.Td>Backend Developer</Table.Td>
              <Table.Td>89/100</Table.Td>
              <Table.Td>Medium-High</Table.Td>
              <Table.Td>
              <Link to="/missions/new">
                Create mission and practice Docker Compose networking
              </Link>
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Card>
    </Stack>
  );
}
