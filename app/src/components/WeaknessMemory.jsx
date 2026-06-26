import { Badge, Card, Table, Title } from '@mantine/core';

export default function WeaknessMemory({ weaknessMemory }) {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4} mb="md">
        Weakness Memory
      </Title>

      <Table withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Weak Area</Table.Th>
            <Table.Th>Count</Table.Th>
            <Table.Th>Severity</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {weaknessMemory.map((item) => (
            <Table.Tr key={item.tag}>
              <Table.Td>{item.label}</Table.Td>
              <Table.Td>{item.count}</Table.Td>
              <Table.Td>
                <Badge
                  color={
                    item.severity === 'High'
                      ? 'red'
                      : item.severity === 'Medium'
                        ? 'orange'
                        : 'green'
                  }
                >
                  {item.severity}
                </Badge>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Card>
  );
}