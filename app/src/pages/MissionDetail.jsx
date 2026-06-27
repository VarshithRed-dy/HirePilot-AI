import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import EvidenceFitTable from '../components/EvidenceFitTable';
import EvidenceRiskContrast from '../components/EvidenceRiskContrast';
import InterviewRiskCard from '../components/InterviewRiskCard';
import LemmaStateInspector from '../components/LemmaStateInspector';
import MissionSummary from '../components/MissionSummary';
import MockAnswerPanel from '../components/MockAnswerPanel';
import ScoreExplanation from '../components/ScoreExplanation';
import UpdatedPracticePlan from '../components/UpdatedPracticePlan';
import WeaknessMemory from '../components/WeaknessMemory';
import WorkflowTrace from '../components/WorkflowTrace';
import LemmaIntegrationStatus from '../components/LemmaIntegrationStatus';

import { candidateProfile } from '../demo/candidateProfile';
import { syncMissionToLemma } from '../lemma/syncMissionToLemma';
import { clearState, loadState, saveState } from '../storage/localStore';
import { DEMO_MISSION_STORAGE_KEY } from '../storage/storageKeys';
import {
  getMissionById,
  saveMissionToHistory,
} from '../storage/missionHistoryStore';
import { evaluateMockAnswer } from '../workflows/evaluateMockAnswer';

function getRequirementSourceLabel(missionState) {
  const source =
    missionState?.requirementSource ||
    missionState?.requirement_source ||
    missionState?.mission?.requirementSource ||
    missionState?.mission?.requirement_source;

  if (source === 'live_job_description') {
    return 'Live Job Description';
  }

  return 'Seeded Demo';
}

function getEvidenceSourceLabel(missionState) {
  const source =
    missionState?.evidenceSource ||
    missionState?.evidence_source ||
    missionState?.mission?.evidenceSource ||
    missionState?.mission?.evidence_source;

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

function getExternalMissionId(missionState) {
  return (
    missionState?.mission?.external_mission_id ||
    missionState?.mission?.externalMissionId ||
    missionState?.mission?.id ||
    missionState?.external_mission_id ||
    missionState?.externalMissionId ||
    missionState?.id
  );
}

function buildSyncedMissionState({ missionState, result, syncedAt }) {
  const syncStatus = result?.ok === false ? 'sync_failed' : 'synced';

  return {
    ...missionState,
    sync_status: syncStatus,
    lastSyncedAt: syncedAt,
    last_synced_at: syncedAt,
    lastSyncSummary: {
      ok: result?.ok !== false,
      mode: result?.mode || 'upsert',
      created: result?.created ?? 0,
      updated: result?.updated ?? 0,
      skipped: result?.skipped ?? 0,
      tableCounts: result?.tableCounts ?? {},
    },
    last_sync_summary: {
      ok: result?.ok !== false,
      mode: result?.mode || 'upsert',
      created: result?.created ?? 0,
      updated: result?.updated ?? 0,
      skipped: result?.skipped ?? 0,
      tableCounts: result?.tableCounts ?? {},
    },
    mission: {
      ...missionState.mission,
      sync_status: syncStatus,
      lastSyncedAt: syncedAt,
      last_synced_at: syncedAt,
      updatedAt: missionState.mission?.updatedAt || syncedAt,
    },
  };
}

function buildFailedSyncMissionState({ missionState, errorMessage }) {
  const failedAt = new Date().toISOString();

  return {
    ...missionState,
    sync_status: 'sync_failed',
    lastSyncError: errorMessage,
    last_sync_error: errorMessage,
    lastSyncSummary: {
      ok: false,
      mode: 'upsert',
      created: 0,
      updated: 0,
      skipped: 0,
    },
    last_sync_summary: {
      ok: false,
      mode: 'upsert',
      created: 0,
      updated: 0,
      skipped: 0,
    },
    updatedAt: failedAt,
    mission: {
      ...missionState.mission,
      sync_status: 'sync_failed',
      updatedAt: missionState.mission?.updatedAt || failedAt,
    },
  };
}

function loadInitialMissionState(missionId) {
  if (missionId) {
    const missionFromHistory = getMissionById(missionId);

    if (missionFromHistory) {
      return missionFromHistory;
    }
  }

  return loadState(DEMO_MISSION_STORAGE_KEY, null);
}

export default function MissionDetail() {
  const { missionId } = useParams();
  const lemmaSyncInFlightRef = useRef(false);

  const [missionState, setMissionState] = useState(() =>
    loadInitialMissionState(missionId)
  );

  const [lemmaSyncLoading, setLemmaSyncLoading] = useState(false);
  const [lemmaSyncResult, setLemmaSyncResult] = useState(null);
  const [lemmaSyncError, setLemmaSyncError] = useState(null);

  useEffect(() => {
    if (!missionId) {
      return;
    }

    const missionFromHistory = getMissionById(missionId);

    if (missionFromHistory) {
      setMissionState(missionFromHistory);
      setLemmaSyncResult(null);
      setLemmaSyncError(null);
    }
  }, [missionId]);

  useEffect(() => {
    if (missionState) {
      saveState(DEMO_MISSION_STORAGE_KEY, missionState);
      saveMissionToHistory(missionState);
    }
  }, [missionState]);

  function handleSubmitMockAnswer(answerText) {
    if (!missionState) {
      return;
    }

    const updatedMissionState = evaluateMockAnswer({
      missionState,
      answerText,
    });

    saveState(DEMO_MISSION_STORAGE_KEY, updatedMissionState);
    saveMissionToHistory(updatedMissionState);

    setMissionState(updatedMissionState);
    setLemmaSyncResult(null);
    setLemmaSyncError(null);
  }

  async function handleSyncToLemma() {
    if (!missionState || lemmaSyncInFlightRef.current) {
      return;
    }

    lemmaSyncInFlightRef.current = true;
    setLemmaSyncLoading(true);
    setLemmaSyncError(null);
    setLemmaSyncResult(null);

    try {
      const result = await syncMissionToLemma({
        missionState,
        candidateProfile: missionState.candidateProfile || candidateProfile,
      });

      const syncedAt = result?.syncedAt || new Date().toISOString();

      const syncedMissionState = buildSyncedMissionState({
        missionState,
        result,
        syncedAt,
      });

      saveState(DEMO_MISSION_STORAGE_KEY, syncedMissionState);
      saveMissionToHistory(syncedMissionState);

      setMissionState(syncedMissionState);
      setLemmaSyncResult(result);
    } catch (error) {
      console.error('Lemma sync failed:', error);

      const errorMessage = error?.message ?? 'Lemma sync failed.';
      const failedMissionState = buildFailedSyncMissionState({
        missionState,
        errorMessage,
      });

      saveMissionToHistory(failedMissionState);

      setMissionState(failedMissionState);
      setLemmaSyncError(errorMessage);
    } finally {
      lemmaSyncInFlightRef.current = false;
      setLemmaSyncLoading(false);
    }
  }

  function handleResetDemo() {
    clearState(DEMO_MISSION_STORAGE_KEY);
    setMissionState(null);
    setLemmaSyncResult(null);
    setLemmaSyncError(null);
    lemmaSyncInFlightRef.current = false;
    setLemmaSyncLoading(false);
  }

  if (!missionState) {
    return (
      <Alert title="No Job Mission found" color="yellow">
        Create a Job Mission first so the workflow can generate requirements,
        evidence matches, scores, risk, and practice plan.

        <Group mt="md">
          <Button component={Link} to="/missions/new">
            Create Job Mission
          </Button>

          <Button component={Link} to="/dashboard" variant="light">
            Back to Dashboard
          </Button>
        </Group>
      </Alert>
    );
  }

  const hasSubmittedMockAnswer = missionState.mockAnswers?.length > 0;
  const currentMissionId = getExternalMissionId(missionState);

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Group>
          <Button
            onClick={handleSyncToLemma}
            loading={lemmaSyncLoading}
            disabled={lemmaSyncLoading}
          >
            Test Lemma Sync Path
          </Button>

          <Button component={Link} to="/dashboard" variant="light">
            Back to Dashboard
          </Button>
        </Group>

        <Button
          variant="outline"
          color="gray"
          onClick={handleResetDemo}
          disabled={lemmaSyncLoading}
        >
          Reset Demo State
        </Button>
      </Group>

      {currentMissionId && (
        <Text size="xs" c="dimmed">
          Mission ID: {currentMissionId}
        </Text>
      )}

      {lemmaSyncResult && (
        <Alert color="green" title="Lemma sync completed" mt="md">
          <Text size="sm">Mode: {lemmaSyncResult.mode}</Text>

          <Text size="sm">
            Created: {lemmaSyncResult.created ?? 0} · Updated:{' '}
            {lemmaSyncResult.updated ?? 0} · Skipped:{' '}
            {lemmaSyncResult.skipped ?? 0}
          </Text>

          {lemmaSyncResult.skipped > 0 && (
            <Text size="xs" c="dimmed" mt="xs">
              Some records were skipped because they were already synced or
              deferred to prevent duplicate writes.
            </Text>
          )}
        </Alert>
      )}

      {lemmaSyncError && (
        <Alert color="red" title="Lemma sync failed" mt="md">
          <Text size="sm">{lemmaSyncError}</Text>
        </Alert>
      )}

      <MissionSummary mission={missionState.mission} />

      <Alert color="blue" variant="light" title="Mission Inputs">
        <Text size="sm">
          Requirement Source: {getRequirementSourceLabel(missionState)}
        </Text>

        <Text size="sm">
          Evidence Source: {getEvidenceSourceLabel(missionState)}
        </Text>

        {missionState?.extractionMode || missionState?.extraction_mode ? (
          <Text size="xs" c="dimmed" mt={4}>
            Extraction Mode:{' '}
            {missionState.extractionMode || missionState.extraction_mode}
          </Text>
        ) : null}
      </Alert>

      <ScoreExplanation />

      <EvidenceRiskContrast />

      <EvidenceFitTable
        requirements={missionState.requirements || missionState.jobRequirements || []}
        evidenceMatches={missionState.evidenceMatches || missionState.evidence_matches || []}
      />

      <InterviewRiskCard riskFactors={missionState.riskFactors} />

      <MockAnswerPanel
        feedback={missionState.feedback}
        onSubmitMockAnswer={handleSubmitMockAnswer}
      />

      <WeaknessMemory weaknessMemory={missionState.weaknessMemory} />

      <UpdatedPracticePlan
        practicePlan={missionState.practicePlan}
        hasSubmittedMockAnswer={hasSubmittedMockAnswer}
      />

      <LemmaIntegrationStatus />

      <LemmaStateInspector
        missionState={missionState}
        candidateProfile={candidateProfile}
        requirementsCount={missionState.requirements?.length ?? 0}
        evidenceMatchesCount={missionState.evidenceMatches?.length ?? 0}
        riskFactorsCount={missionState.riskFactors?.length ?? 0}
        battlePlanCount={missionState.battlePlan?.length ?? 0}
        mockAnswersCount={missionState.mockAnswers?.length ?? 0}
        workflowEventsCount={missionState.workflowEvents?.length ?? 0}
        weaknessMemoryCount={missionState.weaknessMemory?.length ?? 0}
        practicePlanCount={missionState.practicePlan?.length ?? 0}
      />

      <WorkflowTrace workflowEvents={missionState.workflowEvents} />
    </Stack>
  );
}