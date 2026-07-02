import { Button, Card, Group, Stack, Text, Textarea, Title } from '@mantine/core';

export default function JobDescriptionInputPanel({
  jobDescription,
  setJobDescription,
  onExtract,
  isExtracting,
  onUseSampleJob,
}) {
  const canExtract = jobDescription.trim().length > 0 && !isExtracting;

  return (
    <Card withBorder radius="md" padding="lg">
      <Stack gap="md">
        <div>
          <Title order={3}>Paste Job Description</Title>
          <Text size="sm" c="dimmed" mt={4}>
            HirePilot will extract structured requirements before creating the Job Mission.
          </Text>
        </div>

        <Textarea
          minRows={10}
          autosize
          value={jobDescription}
          onChange={(event) => setJobDescription(event.currentTarget.value)}
          placeholder="Paste a job description with responsibilities, required skills, and preferred qualifications."
        />

        <Group justify="space-between" align="center">
          <Text size="xs" c="dimmed">
            Tip: Include responsibilities, required skills, and preferred qualifications.
          </Text>

          <Group gap="sm">
            {onUseSampleJob ? (
              <Button
                variant="light"
                onClick={onUseSampleJob}
                disabled={isExtracting}
              >
                Use sample backend job
              </Button>
            ) : null}

            <Button
              onClick={onExtract}
              loading={isExtracting}
              disabled={!canExtract}
            >
              Extract Requirements
            </Button>
          </Group>
        </Group>
      </Stack>
    </Card>
  );
}