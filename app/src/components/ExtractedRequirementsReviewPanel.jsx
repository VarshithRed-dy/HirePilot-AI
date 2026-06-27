import { Button, Card, Group, Stack, Text, Title } from '@mantine/core';
import RequirementEditCard from './RequirementEditCard';

export default function ExtractedRequirementsReviewPanel({
  extractionResult,
  requirements,
  setRequirements,
  onCreateMission,
  isCreating,
  createButtonLabel = 'Create Job Mission',
}) {
  const updateRequirement = (index, nextRequirement) => {
    setRequirements((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? nextRequirement : item
      )
    );
  };

  const removeRequirement = (index) => {
    setRequirements((current) =>
      current.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const addRequirement = () => {
    setRequirements((current) => [
      ...current,
      {
        id: `req_custom_${current.length + 1}`,
        external_requirement_id: `req_custom_${Date.now()}`,
        title: 'New requirement',
        description: '',
        category: 'General',
        importance: 'Important',
        keywords: [],
        interviewProbe: '',
        source: 'manual_review',
        extractionConfidence: 0.7,
      },
    ]);
  };

  if (!requirements?.length) {
    return null;
  }

  return (
    <Card withBorder radius="md" padding="lg">
      <Stack gap="md">
        <div>
          <Title order={3}>Review Extracted Requirements</Title>
          <Text size="sm" c="dimmed" mt={4}>
            {extractionResult?.reason || 'Review and edit requirements before creating the mission.'}
          </Text>
        </div>

        {requirements.map((requirement, index) => (
          <RequirementEditCard
            key={requirement.external_requirement_id || requirement.id || index}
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
            disabled={requirements.length === 0}
          >
            {createButtonLabel}
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}