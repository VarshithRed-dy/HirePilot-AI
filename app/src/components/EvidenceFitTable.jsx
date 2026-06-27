import { Badge, Card, Table, Text, Title } from '@mantine/core';

function getRequirementId(requirement) {
  return (
    requirement?.id ||
    requirement?.requirementId ||
    requirement?.requirement_id ||
    requirement?.external_requirement_id ||
    requirement?.externalRequirementId ||
    ''
  );
}

function getExternalRequirementId(requirement) {
  return (
    requirement?.external_requirement_id ||
    requirement?.externalRequirementId ||
    requirement?.id ||
    requirement?.requirementId ||
    requirement?.requirement_id ||
    ''
  );
}

function findEvidenceMatch(requirement, evidenceMatches) {
  const requirementId = getRequirementId(requirement);
  const externalRequirementId = getExternalRequirementId(requirement);

  return evidenceMatches.find((item) => {
    return (
      item?.requirementId === requirementId ||
      item?.requirement_id === requirementId ||
      item?.external_requirement_id === externalRequirementId ||
      item?.externalRequirementId === externalRequirementId ||
      item?.requirementId === externalRequirementId ||
      item?.requirement_id === externalRequirementId
    );
  });
}

function getRequirementLabel(requirement, match) {
  return (
    requirement?.requirement ||
    requirement?.title ||
    requirement?.name ||
    requirement?.description ||
    match?.requirement ||
    match?.jobRequirement ||
    match?.job_requirement ||
    match?.requirementTitle ||
    match?.requirement_title ||
    'Requirement pending review'
  );
}

function getCandidateEvidence(match) {
  return (
    match?.candidateEvidence ||
    match?.candidate_evidence ||
    match?.evidenceSummary ||
    match?.evidence_summary ||
    match?.evidenceTitle ||
    match?.evidence_title ||
    'Evidence pending review'
  );
}

function getVerdict(match) {
  return match?.verdict || 'Missing';
}

function getVerdictColor(verdict) {
  if (verdict === 'Strong') return 'green';
  if (verdict === 'Partial') return 'yellow';
  return 'red';
}

export default function EvidenceFitTable({
  requirements = [],
  evidenceMatches = [],
}) {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4} mb="md">
        Evidence Fit Table
      </Title>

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
          {requirements.map((requirement, index) => {
            const match = findEvidenceMatch(requirement, evidenceMatches);
            const verdict = getVerdict(match);

            return (
              <Table.Tr key={getExternalRequirementId(requirement) || index}>
                <Table.Td>
                  <Text fw={500}>
                    {getRequirementLabel(requirement, match)}
                  </Text>

                  {requirement?.category ? (
                    <Text size="xs" c="dimmed">
                      {requirement.category}
                    </Text>
                  ) : null}
                </Table.Td>

                <Table.Td>
                  {requirement?.importance || 'Important'}
                </Table.Td>

                <Table.Td>
                  <Text size="sm">
                    {getCandidateEvidence(match)}
                  </Text>
                </Table.Td>

                <Table.Td>
                  <Badge color={getVerdictColor(verdict)}>
                    {verdict}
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