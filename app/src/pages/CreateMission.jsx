import { Button, Card, Stack, Text, Textarea, TextInput, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { sampleJob } from '../demo/sampleJob';

export default function CreateMission() {
  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Create Job Mission</Title>
        <Text c="dimmed">
          Convert a job description into evidence fit, interview risk, and a practice plan.
        </Text>
      </div>

      <Card withBorder radius="md" p="lg">
        <Stack>
          <TextInput
            label="Company"
            value={sampleJob.companyName}
            readOnly
          />

          <TextInput
            label="Role"
            value={sampleJob.roleTitle}
            readOnly
          />

          <Textarea
            label="Company Context"
            value={sampleJob.companyContext}
            minRows={3}
            readOnly
          />

          <Textarea
            label="Job Description"
            value={sampleJob.jobDescription}
            minRows={10}
            readOnly
          />

          <Button component={Link} to="/missions/demo-mission">
            Run Mission Workflow
          </Button>
        </Stack>
      </Card>
    </Stack>
  );
}
