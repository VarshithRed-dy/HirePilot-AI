import { Badge, Card, Table, Text, Title } from '@mantine/core';
import { seededEvidenceMatches, seededRequirements } from '../demo/seededMission';

export default function EvidenceFitTable() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4} mb="md">Evidence Fit Table</Title>

      <Table striped withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Job Requirement</Table.Th>
            <Table.Th>Importance</Table.Th>
            <Table.Th>Candidate Evidence</Table.Th>
            <Table.Th>Verdict</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {seededRequirements.map((requirement) => {
            const match = seededEvidenceMatches.find(
              (item) => item.requirementId === requirement.id
            );

            return (
              <Table.Tr key={requirement.id}>
                <Table.Td>{requirement.requirement}</Table.Td>
                <Table.Td>{requirement.importance}</Table.Td>
                <Table.Td>
                  <Text size="sm">{match?.candidateEvidence}</Text>
                </Table.Td>
                <Table.Td>
                  <Badge
                    color={
                      match?.verdict === 'Strong'
                        ? 'green'
                        : match?.verdict === 'Partial'
                          ? 'yellow'
                          : 'red'
                    }
                  >
                    {match?.verdict}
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
