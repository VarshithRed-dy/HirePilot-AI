import { Button, Card, Group, Stack, Text, Title } from '@mantine/core';
import RequirementEditCard from './RequirementEditCard';

export default function ExtractedRequirementsReviewPanel({
  extractionResult,
  requirements = [],
  setRequirements,
  onCreateMission,
  isCreating,
  createButtonLabel = 'Create Job Mission',
}) {
  const safeRequirements = Array.isArray(requirements) ? requirements : [];

  const updateRequirement = (index, nextRequirement) => {
    setRequirements((current) => {
      const safeCurrent = Array.isArray(current) ? current : [];

      return safeCurrent.map((item, itemIndex) =>
        itemIndex === index ? nextRequirement : item
      );
    });
  };

  const removeRequirement = (index) => {
    setRequirements((current) => {
      const safeCurrent = Array.isArray(current) ? current : [];

      return safeCurrent.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const addRequirement = () => {
    setRequirements((current) => {
      const safeCurrent = Array.isArray(current) ? current : [];
      const timestamp = Date.now();

      return [
        ...safeCurrent,
        {
          id: `req_custom_${safeCurrent.length + 1}`,
          external_requirement_id: `req_custom_${timestamp}`,
          title: 'New requirement',
          description: '',
          category: 'General',
          importance: 'Important',
          keywords: [],
          interviewProbe: '',
          interview_probe: '',
          source: 'manual_review',
          extractionConfidence: 0.7,
          extraction_confidence: 0.7,
        },
      ];
    });
  };

  if (safeRequirements.length === 0) {
    return null;
  }

  return (
    <Card withBorder radius="md" padding="lg">
      <Stack gap="md">
        <div>
          <Title order={3}>Review Extracted Requirements</Title>

          <Text size="sm" c="dimmed" mt={4}>
            {extractionResult?.reason ||
              'Review and edit requirements before matching candidate evidence.'}
          </Text>
        </div>

        {safeRequirements.map((requirement, index) => (
          <RequirementEditCard
            key={
              requirement.external_requirement_id ||
              requirement.externalRequirementId ||
              requirement.id ||
              index
            }
            requirement={requirement}
            index={index}
            onChange={updateRequirement}
            onRemove={removeRequirement}
          />
        ))}

        <Group justify="space-between">
          <Button variant="light" onClick={addRequirement}>
            Add Requirement
          </Button>

          <Button
            onClick={onCreateMission}
            loading={isCreating}
            disabled={safeRequirements.length === 0 || isCreating}
          >
            {createButtonLabel}
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}