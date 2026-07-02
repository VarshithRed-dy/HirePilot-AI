import { useState } from 'react';
import { Alert, Stack, Text, Title } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

import JobDescriptionInputPanel from '../components/JobDescriptionInputPanel';
import ExtractedRequirementsReviewPanel from '../components/ExtractedRequirementsReviewPanel';
import CandidateEvidenceLibraryPanel from '../components/CandidateEvidenceLibraryPanel';
import EvidenceMatchReviewPanel from '../components/EvidenceMatchReviewPanel';

import { extractRequirementsFromJobDescription } from '../jd/extractRequirementsFromJobDescription';
import { generateJobMission } from '../workflows/generateJobMission';
import { getMissionId } from '../storage/missionHistoryStore';

import { DEFAULT_CANDIDATE_EVIDENCE } from '../evidence/candidateEvidenceLibrary';
import { matchCandidateEvidence } from '../evidence/matchCandidateEvidence';

const SAMPLE_JD = `Backend Developer

We are looking for a Backend Developer with hands-on experience building REST APIs using Python or FastAPI. The role requires strong SQL database experience, preferably PostgreSQL. Experience with Docker or Docker Compose is important for local development and deployment. Familiarity with cloud platforms such as AWS is preferred. The candidate should understand testing, CI/CD pipelines, and reliable backend service design.`;


function normalizeText(value) {
  return String(value || '').toLowerCase();
}

function escapeRegExp(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function jdMentionsAny(jobDescription = '', terms = []) {
  const jd = normalizeText(jobDescription);

  return terms.some((term) => {
    const normalizedTerm = normalizeText(term).trim();

    if (!normalizedTerm) {
      return false;
    }

    // Short terms like "ui" must match as a real word.
    // This prevents "building" from matching "ui".
    if (normalizedTerm.length <= 2) {
      const wordRegex = new RegExp(`\\b${escapeRegExp(normalizedTerm)}\\b`);
      return wordRegex.test(jd);
    }

    // Single-word terms should also match word boundaries.
    if (/^[a-z0-9]+$/.test(normalizedTerm)) {
      const wordRegex = new RegExp(`\\b${escapeRegExp(normalizedTerm)}\\b`);
      return wordRegex.test(jd);
    }

    // Multi-word or hyphenated terms can use phrase matching.
    return jd.includes(normalizedTerm);
  });
}

function shouldKeepRequirementForJob(requirement = {}, jobDescription = '') {
  const title = normalizeText(
    requirement.title || requirement.requirement || requirement.name
  );

  const category = normalizeText(requirement.category);

  const isFrontendRequirement =
    title.includes('react') ||
    title.includes('frontend') ||
    title.includes('front-end') ||
    category === 'frontend';

  if (isFrontendRequirement) {
    return jdMentionsAny(jobDescription, [
      'react',
      'frontend',
      'front-end',
      'javascript',
      'typescript',
      'ui',
      'client-side',
      'web application',
    ]);
  }

  const isKubernetesRequirement =
    title.includes('kubernetes') ||
    title.includes('k8s') ||
    title.includes('helm') ||
    title.includes('cluster');

  if (isKubernetesRequirement) {
    return jdMentionsAny(jobDescription, [
      'kubernetes',
      'k8s',
      'helm',
      'cluster',
      'pods',
      'eks',
      'gke',
      'aks',
    ]);
  }

  return true;
}

function normalizeRequirementImportance(requirement = {}, jobDescription = '') {
  const title = normalizeText(
    requirement.title || requirement.requirement || requirement.name
  );

  const jd = normalizeText(jobDescription);

  if (
    title.includes('fastapi') ||
    title.includes('python backend') ||
    title.includes('python')
  ) {
    if (
      jd.includes('hands-on experience building rest apis') ||
      jd.includes('python or fastapi') ||
      jd.includes('fastapi')
    ) {
      return {
        ...requirement,
        importance: 'Must-have',
      };
    }
  }

  if (title.includes('sql') || title.includes('postgresql')) {
    if (
      jd.includes('strong sql') ||
      jd.includes('sql database') ||
      jd.includes('postgresql')
    ) {
      return {
        ...requirement,
        importance: 'Must-have',
      };
    }
  }

  if (title.includes('docker') || title.includes('compose')) {
    if (
      jd.includes('docker or docker compose is important') ||
      jd.includes('docker compose is important') ||
      jd.includes('docker compose') ||
      jd.includes('docker')
    ) {
      return {
        ...requirement,
        importance: 'Important',
      };
    }
  }

  if (title.includes('aws') || title.includes('cloud')) {
    if (
      jd.includes('preferred') ||
      jd.includes('familiarity') ||
      jd.includes('nice to have') ||
      jd.includes('plus')
    ) {
      return {
        ...requirement,
        importance: 'Nice-to-have',
      };
    }
  }

  if (
    title.includes('ci/cd') ||
    title.includes('pipeline') ||
    title.includes('pipelines')
  ) {
    return {
      ...requirement,
      importance: 'Important',
    };
  }

  if (title.includes('testing') || title.includes('automated testing')) {
    return {
      ...requirement,
      importance: 'Important',
    };
  }

  return requirement;
}

function prepareRequirementsForReview(requirements = [], jobDescription = '') {
  return (Array.isArray(requirements) ? requirements : [])
    .filter((requirement) =>
      shouldKeepRequirementForJob(requirement, jobDescription)
    )
    .map((requirement) =>
      normalizeRequirementImportance(requirement, jobDescription)
    )
    .map((requirement, index) => ({
      ...requirement,
      dueOrder: index + 1,
    }));
}

export default function CreateMission() {
  const navigate = useNavigate();

  const [jobDescription, setJobDescription] = useState('');
  const [extractionResult, setExtractionResult] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [evidenceMatches, setEvidenceMatches] = useState([]);

  const [isExtracting, setIsExtracting] = useState(false);
  const [isMatchingEvidence, setIsMatchingEvidence] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [error, setError] = useState('');
  const [candidateEvidence] = useState(DEFAULT_CANDIDATE_EVIDENCE);

  function resetDownstreamState() {
    setExtractionResult(null);
    setRequirements([]);
    setEvidenceMatches([]);
  }

  function handleUseSampleJob() {
    setError('');
    resetDownstreamState();
    setJobDescription(SAMPLE_JD);
  }

  function handleJobDescriptionChange(value) {
    setError('');
    setJobDescription(value);
    resetDownstreamState();
  }

  function handleExtract() {
    setError('');
  
    if (!jobDescription.trim()) {
      setError('Paste a job description before extracting requirements.');
      return;
    }
  
    setIsExtracting(true);
  
    try {
      const result = extractRequirementsFromJobDescription(jobDescription);
  
      const reviewedRequirements = prepareRequirementsForReview(
        result.requirements || [],
        jobDescription
      );
  
      setExtractionResult({
        ...result,
        requirements: reviewedRequirements,
      });
  
      setRequirements(reviewedRequirements);
      setEvidenceMatches([]);
    } catch (err) {
      setError(err?.message || 'Unable to extract requirements.');
    } finally {
      setIsExtracting(false);
    }
  }

  function handleMatchEvidence() {
    setError('');

    if (requirements.length === 0) {
      setError('Extract at least one requirement before matching evidence.');
      return;
    }

    setIsMatchingEvidence(true);

    try {
      const matches = matchCandidateEvidence({
        requirements,
        candidateEvidence,
      });

      setEvidenceMatches(matches || []);
    } catch (err) {
      setError(err?.message || 'Unable to match candidate evidence.');
    } finally {
      setIsMatchingEvidence(false);
    }
  }

  async function handleCreateMission() {
    setError('');

    if (requirements.length === 0) {
      setError('Extract requirements before creating a Job Mission.');
      return;
    }

    if (evidenceMatches.length === 0) {
      setError('Match candidate evidence before creating a Job Mission.');
      return;
    }

    setIsCreating(true);

    try {
      const missionState = await generateJobMission({
        jobDescription,
        extractedRequirements: requirements,
        reviewedEvidenceMatches: evidenceMatches,
        candidateEvidence,
        extractionResult,
        source: 'live_job_description',
        evidenceSource: 'candidate_evidence_matching',
      });

      const missionId = getMissionId(missionState);
      navigate(`/missions/${missionId}`);
    } catch (err) {
      setError(err?.message || 'Unable to create Job Mission.');
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Stack gap="lg">
      <div>
        <Title order={1}>Create Job Mission</Title>
        <Text c="dimmed" mt={4}>
          Paste a job description, extract requirements, match candidate evidence,
          then create a readiness mission.
        </Text>
      </div>

      {error ? (
        <Alert color="red" title="Create Mission Error">
          {error}
        </Alert>
      ) : null}

      <JobDescriptionInputPanel
        jobDescription={jobDescription}
        setJobDescription={handleJobDescriptionChange}
        onExtract={handleExtract}
        isExtracting={isExtracting}
        onUseSampleJob={handleUseSampleJob}
      />

      {requirements.length > 0 ? (
        <ExtractedRequirementsReviewPanel
          extractionResult={extractionResult}
          requirements={requirements}
          setRequirements={setRequirements}
          onCreateMission={handleMatchEvidence}
          isCreating={isMatchingEvidence}
          createButtonLabel="Match Candidate Evidence"
        />
      ) : null}

      {requirements.length > 0 ? (
        <CandidateEvidenceLibraryPanel evidenceItems={candidateEvidence} />
      ) : null}

      {evidenceMatches.length > 0 ? (
        <EvidenceMatchReviewPanel
          evidenceMatches={evidenceMatches}
          setEvidenceMatches={setEvidenceMatches}
          onCreateMission={handleCreateMission}
          isCreating={isCreating}
        />
      ) : null}
    </Stack>
  );
}