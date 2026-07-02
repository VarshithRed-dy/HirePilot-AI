import {
  Badge,
  Card,
  Group,
  Stack,
  Table,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';

import { cleanMatchedKeywords } from '../utils/keywordUtils';


function getSafeSourceSnippet(requirement = {}) {
  const snippet =
    requirement.sourceSnippet ||
    requirement.source_snippet ||
    requirement.sourceText ||
    requirement.source_text ||
    requirement.source ||
    '';

  const cleanSnippet = String(snippet || '').trim();

  if (
    cleanSnippet.length < 18 ||
    cleanSnippet.startsWith(',') ||
    cleanSnippet === '-' ||
    cleanSnippet === '—'
  ) {
    return (
      requirement.description ||
      requirement.title ||
      requirement.requirement ||
      'Extracted from the job description.'
    );
  }

  return cleanSnippet;
}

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
    match?.requirement ||
    match?.jobRequirement ||
    match?.job_requirement ||
    match?.requirementTitle ||
    match?.requirement_title ||
    requirement?.description ||
    'Requirement pending review'
  );
}

function getRequirementDescription(requirement) {
  return requirement?.description || '';
}

function getCandidateEvidenceTitle(match) {
  return (
    match?.evidenceTitle ||
    match?.evidence_title ||
    match?.candidateEvidence ||
    match?.candidate_evidence ||
    'Evidence pending review'
  );
}

function getCandidateEvidenceSummary(match) {
  return (
    match?.evidenceSummary ||
    match?.evidence_summary ||
    match?.candidateEvidence ||
    match?.candidate_evidence ||
    ''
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

function getSourceLabel(match) {
  const source = match?.source || '';

  if (source === 'candidate_evidence_matching') {
    return 'Candidate Evidence Matching';
  }

  if (source === 'keyword_placeholder') {
    return 'Keyword Placeholder';
  }

  if (source === 'seeded_demo') {
    return 'Seeded Demo';
  }

  return source || 'Evidence Review';
}

function getConfidence(match) {
  const confidence = Number(match?.confidence);

  if (!Number.isFinite(confidence)) {
    return null;
  }

  return Math.round(confidence * 100);
}

function getMatchedKeywords(match = {}) {
  const keywords = match?.matchedKeywords || match?.matched_keywords || [];
  return cleanMatchedKeywords(keywords);
}

function getRiskLabel(match) {
  return match?.riskLevel || match?.risk_level || null;
}

export default function EvidenceFitTable({
  requirements = [],
  evidenceMatches = [],
}) {
  const safeRequirements = Array.isArray(requirements) ? requirements : [];
  const safeEvidenceMatches = Array.isArray(evidenceMatches) ? evidenceMatches : [];
  return (
    <Card withBorder radius="md" p="lg">
      <Group justify="space-between" align="flex-start" mb="md">
        <div>
          <Title order={4}>Evidence Fit Table</Title>
          <Text size="sm" c="dimmed" mt={4}>
          Candidate Evidence Matching compares each job requirement against structured candidate proof.
          </Text>
        </div>

        <Badge variant="light" color="blue">
          Candidate Evidence Matching
        </Badge>
      </Group>

      <Table striped withTableBorder verticalSpacing="md">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Job Requirement</Table.Th>
            <Table.Th>Importance</Table.Th>
            <Table.Th>Candidate Evidence</Table.Th>
            <Table.Th>Fit</Table.Th>
          </Table.Tr>
        </Table.Thead>

        <Table.Tbody>
          {safeRequirements.map((requirement, index) => {
            const match = findEvidenceMatch(requirement, safeEvidenceMatches);
            const verdict = getVerdict(match);
            const confidence = getConfidence(match);
            const matchedKeywords = getMatchedKeywords(match);
            const riskLabel = getRiskLabel(match);

            return (
              <Table.Tr key={getExternalRequirementId(requirement) || index}>
                <Table.Td>
                  <Stack gap={4}>
                    <Text fw={600}>
                      {getRequirementLabel(requirement, match)}
                    </Text>

                    {requirement?.category ? (
                      <Text size="xs" c="dimmed">
                        {requirement.category}
                      </Text>
                    ) : null}

                  {getRequirementDescription(requirement) ? (
                    <Text size="xs" c="dimmed" lineClamp={2}>
                      {getRequirementDescription(requirement)}
                    </Text>
                  ) : null}

                  <Text size="xs" c="dimmed" lineClamp={2}>
                    Source: {getSafeSourceSnippet(requirement)}
                  </Text>
                  </Stack>
                </Table.Td>

                <Table.Td>
                  <Badge variant="light">
                    {requirement?.importance || 'Important'}
                  </Badge>
                </Table.Td>

                <Table.Td>
                  <Stack gap={5}>
                    <Text size="sm" fw={500}>
                      {getCandidateEvidenceTitle(match)}
                    </Text>

                    {getCandidateEvidenceSummary(match) ? (
                      <Text size="xs" c="dimmed" lineClamp={2}>
                        {getCandidateEvidenceSummary(match)}
                      </Text>
                    ) : null}

                    <Group gap="xs">
                      <Badge size="xs" variant="outline">
                        {getSourceLabel(match)}
                      </Badge>

                      {confidence !== null ? (
                        <Badge size="xs" variant="outline" color="blue">
                          {confidence}% confidence
                        </Badge>
                      ) : null}

                      {riskLabel ? (
                        <Badge size="xs" variant="outline" color="orange">
                          {riskLabel} risk
                        </Badge>
                      ) : null}
                    </Group>

                    {matchedKeywords.length > 0 ? (
                      <Tooltip label={matchedKeywords.join(', ')}>
                        <Group gap={4}>
                          {matchedKeywords.slice(0, 4).map((keyword) => (
                            <Badge key={keyword} size="xs" variant="light">
                              {keyword}
                            </Badge>
                          ))}
                          {matchedKeywords.length > 4 ? (
                            <Text size="xs" c="dimmed">
                              +{matchedKeywords.length - 4}
                            </Text>
                          ) : null}
                        </Group>
                      </Tooltip>
                    ) : null}
                  </Stack>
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