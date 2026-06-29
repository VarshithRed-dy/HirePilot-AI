import { Badge, Card, Table, Text, Title } from '@mantine/core';

export default function InterviewRiskCard({ riskFactors = [] }) {
  const safeRiskFactors = Array.isArray(riskFactors) ? riskFactors : [];

  if (safeRiskFactors.length === 0) {
    return null;
  }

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
          {safeRiskFactors.map((risk, index) => {
            const riskLevel = risk?.riskLevel || risk?.risk_level || 'Medium';

            return (
              <Table.Tr key={risk?.id || risk?.area || index}>
                <Table.Td>{risk?.area || risk?.riskArea || risk?.risk_area || 'Risk area'}</Table.Td>
                <Table.Td>{risk?.jobNeed || risk?.job_need || 'Important'}</Table.Td>
                <Table.Td>
                  <Text size="sm">
                    {risk?.candidateEvidence || risk?.candidate_evidence || 'Evidence pending review'}
                  </Text>
                </Table.Td>
                <Table.Td>
                  {risk?.weaknessMemory || risk?.weakness_memory || 'No prior weakness'}
                </Table.Td>
                <Table.Td>
                  <Badge
                    color={
                      riskLevel === 'High'
                        ? 'red'
                        : riskLevel === 'Medium-High'
                          ? 'orange'
                          : riskLevel === 'Medium'
                            ? 'yellow'
                            : 'green'
                    }
                  >
                    {riskLevel}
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