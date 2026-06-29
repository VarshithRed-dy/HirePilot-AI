import { Badge, Card, Table, Title } from '@mantine/core';

export default function WeaknessMemory({ weaknessMemory = [] }) {
  const safeWeaknessMemory = Array.isArray(weaknessMemory)
    ? weaknessMemory
    : [];

  if (safeWeaknessMemory.length === 0) {
    return null;
  }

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
          {safeWeaknessMemory.map((item, index) => {
            const severity = item?.severity || item?.riskLevel || item?.risk_level || 'Medium';

            return (
              <Table.Tr key={item?.tag || item?.id || index}>
                <Table.Td>{item?.label || item?.tag || item?.area || 'Weak area'}</Table.Td>
                <Table.Td>{item?.count ?? 1}</Table.Td>
                <Table.Td>
                  <Badge
                    color={
                      severity === 'High'
                        ? 'red'
                        : severity === 'Medium'
                          ? 'orange'
                          : 'green'
                    }
                  >
                    {severity}
                  </Badge>
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Card>
  );
}