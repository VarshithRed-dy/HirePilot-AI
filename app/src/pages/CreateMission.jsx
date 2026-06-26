import { Button, Card, Stack, Text, Textarea, TextInput, Title } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { sampleJob } from '../demo/sampleJob';
import { candidateProfile } from '../demo/candidateProfile';
import { generateJobMission } from '../workflows/generateJobMission';
import { saveState } from '../storage/localStore';
import { DEMO_MISSION_STORAGE_KEY } from '../storage/storageKeys';

export default function CreateMission() {
  const navigate = useNavigate();

  function handleRunMissionWorkflow() {
    const missionState = generateJobMission({
      candidateProfile,
      job: sampleJob,
    });

    saveState(DEMO_MISSION_STORAGE_KEY, missionState);

    navigate(`/missions/${missionState.mission.id}`);
  }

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

          <Button onClick={handleRunMissionWorkflow}>
            Run Mission Workflow
          </Button>
        </Stack>
      </Card>
    </Stack>
  );
}