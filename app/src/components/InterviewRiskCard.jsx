import { Badge, Card, Table, Text, Title } from '@mantine/core';

export default function InterviewRiskCard({ riskFactors }) {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Interview Readiness Risk</Title>
      <Text c="dimmed" mb="md">
        Risk is based on job importance, evidence strength, weakness memory, and mock-answer gaps.
      </Text>

      <Table striped withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Risk Area</Table.Th>
            <Table.Th>Job Need</Table.Th>
            <Table.Th>Candidate Evidence</Table.Th>
            <Table.Th>Weakness Memory</Table.Th>
            <Table.Th>Risk</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {riskFactors.map((risk) => (
            <Table.Tr key={risk.id}>
              <Table.Td>{risk.area}</Table.Td>
              <Table.Td>{risk.jobNeed}</Table.Td>
              <Table.Td>
                <Text size="sm">{risk.candidateEvidence}</Text>
              </Table.Td>
              <Table.Td>{risk.weaknessMemory}</Table.Td>
              <Table.Td>
                <Badge
                  color={
                    risk.riskLevel === 'High'
                      ? 'red'
                      : risk.riskLevel === 'Medium-High'
                        ? 'orange'
                        : risk.riskLevel === 'Medium'
                          ? 'yellow'
                          : 'green'
                  }
                >
                  {risk.riskLevel}
                </Badge>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Card>
  );
}