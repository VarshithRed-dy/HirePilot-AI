import { useState } from 'react';
import { Alert, Stack, Text, Title } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import JobDescriptionInputPanel from '../components/JobDescriptionInputPanel';
import ExtractedRequirementsReviewPanel from '../components/ExtractedRequirementsReviewPanel';
import { extractRequirementsFromJobDescription } from '../jd/extractRequirementsFromJobDescription';
import { generateJobMission } from '../workflows/generateJobMission';
import { getMissionId } from '../storage/missionHistoryStore';

const SAMPLE_JD = `Backend Developer

We are looking for a Backend Developer with hands-on experience building REST APIs using Python or FastAPI. The role requires strong SQL database experience, preferably PostgreSQL. Experience with Docker or Docker Compose is important for local development and deployment. Familiarity with cloud platforms such as AWS is preferred. The candidate should understand testing, CI/CD pipelines, and reliable backend service design.`;

export default function CreateMission() {
  const navigate = useNavigate();

  const [jobDescription, setJobDescription] = useState(SAMPLE_JD);
  const [extractionResult, setExtractionResult] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  const handleExtract = () => {
    setError('');
    setIsExtracting(true);

    try {
      const result = extractRequirementsFromJobDescription(jobDescription);
      setExtractionResult(result);
      setRequirements(result.requirements || []);
    } catch (err) {
      setError(err?.message || 'Unable to extract requirements.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleCreateMission = async () => {
    setError('');
    setIsCreating(true);

    try {
      const missionState = await generateJobMission({
        jobDescription,
        extractedRequirements: requirements,
        extractionResult,
        source: 'live_job_description',
      });

      const missionId = getMissionId(missionState);
      navigate(`/missions/${missionId}`);
    } catch (err) {
      setError(err?.message || 'Unable to create Job Mission.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Stack gap="lg">
      <div>
        <Title order={1}>Create Job Mission</Title>
        <Text c="dimmed" mt={4}>
          Paste a job description, extract requirements, then create a readiness mission.
        </Text>
      </div>

      {error ? (
        <Alert color="red" title="Create Mission Error">
          {error}
        </Alert>
      ) : null}

      <JobDescriptionInputPanel
        jobDescription={jobDescription}
        setJobDescription={setJobDescription}
        onExtract={handleExtract}
        isExtracting={isExtracting}
      />

      <ExtractedRequirementsReviewPanel
        extractionResult={extractionResult}
        requirements={requirements}
        setRequirements={setRequirements}
        onCreateMission={handleCreateMission}
        isCreating={isCreating}
      />
    </Stack>
  );
}