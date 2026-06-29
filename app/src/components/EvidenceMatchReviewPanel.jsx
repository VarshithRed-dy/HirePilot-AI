import { Button, Card, Group, Stack, Text, Title } from '@mantine/core';
import EvidenceMatchEditCard from './EvidenceMatchEditCard';

export default function EvidenceMatchReviewPanel({
  evidenceMatches = [],
  setEvidenceMatches,
  onCreateMission,
  isCreating,
}) {
  const safeEvidenceMatches = Array.isArray(evidenceMatches)
    ? evidenceMatches
    : [];

  const updateMatch = (index, nextMatch) => {
    setEvidenceMatches((current) => {
      const safeCurrent = Array.isArray(current) ? current : [];

      return safeCurrent.map((item, itemIndex) =>
        itemIndex === index ? nextMatch : item
      );
    });
  };

  if (safeEvidenceMatches.length === 0) {
    return null;
  }

  return (
    <Card withBorder radius="md" padding="lg">
      <Stack gap="md">
        <div>
          <Title order={3}>Review Candidate Evidence Matches</Title>

          <Text size="sm" c="dimmed" mt={4}>
            These matches determine Evidence Fit and influence Interview Risk.
            Review before creating the mission.
          </Text>
        </div>

        {safeEvidenceMatches.map((match, index) => (
          <EvidenceMatchEditCard
            key={
              match.external_evidence_id ||
              match.externalEvidenceId ||
              match.id ||
              index
            }
            match={match}
            index={index}
            onChange={updateMatch}
          />
        ))}

        <Group justify="flex-end">
          <Button
            onClick={onCreateMission}
            loading={isCreating}
            disabled={safeEvidenceMatches.length === 0}
          >
            Create Job Mission
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}