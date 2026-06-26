import { Card, Table, Title } from '@mantine/core';
import { seededWeaknessMemory } from '../demo/seededMission';

export default function WeaknessMemory() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4} mb="md">Weakness Memory Update</Title>

      <Table withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Weak Area</Table.Th>
            <Table.Th>Before</Table.Th>
            <Table.Th>After</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {seededWeaknessMemory.map((item) => (
            <Table.Tr key={item.label}>
              <Table.Td>{item.label}</Table.Td>
              <Table.Td>{item.before}</Table.Td>
              <Table.Td>{item.after}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Card>
  );
}
