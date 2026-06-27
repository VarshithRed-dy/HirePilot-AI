import {
  Button,
  Card,
  Group,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { candidateProfile } from '../demo/candidateProfile';
import { generateJobMission } from '../workflows/generateJobMission';
import { saveState } from '../storage/localStore';
import { DEMO_MISSION_STORAGE_KEY } from '../storage/storageKeys';

const DEFAULT_JOB = {
  companyName: 'Acme AI',
  roleTitle: 'Backend Developer',
  companyContext:
    'Acme AI is building backend services for AI-powered product workflows.',
  jobDescription:
    'We are looking for a Backend Developer with experience in FastAPI, PostgreSQL, Docker Compose, concurrency, and cloud fundamentals.',
};

export default function CreateMission() {
  const navigate = useNavigate();

  const [companyName, setCompanyName] = useState(DEFAULT_JOB.companyName);
  const [roleTitle, setRoleTitle] = useState(DEFAULT_JOB.roleTitle);
  const [companyContext, setCompanyContext] = useState(
    DEFAULT_JOB.companyContext
  );
  const [jobDescription, setJobDescription] = useState(
    DEFAULT_JOB.jobDescription
  );

  function handleCreateMission() {
    const missionState = generateJobMission({
      candidateProfile,
      job: {
        companyName,
        roleTitle,
        companyContext,
        jobDescription,
      },
    });

    saveState(DEMO_MISSION_STORAGE_KEY, missionState);

    const missionId =
      missionState?.mission?.external_mission_id ||
      missionState?.mission?.id;

    navigate(missionId ? `/missions/${missionId}` : '/mission');
  }

  return (
    <Stack gap="lg">
      <div>
        <Title order={1}>Create Job Mission</Title>
        <Text c="dimmed" mt={4}>
          Start a Job Mission to compare Evidence Fit against Interview
          Readiness Risk.
        </Text>
      </div>

      <Card withBorder radius="md" padding="lg">
        <Stack gap="md">
          <TextInput
            label="Company"
            value={companyName}
            onChange={(event) => setCompanyName(event.currentTarget.value)}
          />

          <TextInput
            label="Role"
            value={roleTitle}
            onChange={(event) => setRoleTitle(event.currentTarget.value)}
          />

          <Textarea
            label="Company Context"
            minRows={3}
            value={companyContext}
            onChange={(event) => setCompanyContext(event.currentTarget.value)}
          />

          <Textarea
            label="Job Description"
            minRows={6}
            value={jobDescription}
            onChange={(event) => setJobDescription(event.currentTarget.value)}
          />

          <Group justify="flex-end">
            <Button onClick={handleCreateMission}>
              Generate Job Mission
            </Button>
          </Group>
        </Stack>
      </Card>
    </Stack>
  );
}