import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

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
import { evaluateMockAnswer } from '../workflows/evaluateMockAnswer';

export default function MissionDetail() {
  const lemmaSyncInFlightRef = useRef(false);

  const [missionState, setMissionState] = useState(() =>
    loadState(DEMO_MISSION_STORAGE_KEY, null)
  );

  const [lemmaSyncLoading, setLemmaSyncLoading] = useState(false);
  const [lemmaSyncResult, setLemmaSyncResult] = useState(null);
  const [lemmaSyncError, setLemmaSyncError] = useState(null);

  useEffect(() => {
    if (missionState) {
      saveState(DEMO_MISSION_STORAGE_KEY, missionState);
    }
  }, [missionState]);

  function handleSubmitMockAnswer(answerText) {
    const updatedMissionState = evaluateMockAnswer({
      missionState,
      answerText,
    });

    setMissionState(updatedMissionState);
    setLemmaSyncResult(null);
    setLemmaSyncError(null);
  }

  async function handleSyncToLemma() {
    if (lemmaSyncInFlightRef.current) {
      return;
    }

    lemmaSyncInFlightRef.current = true;
    setLemmaSyncLoading(true);
    setLemmaSyncError(null);
    setLemmaSyncResult(null);

    try {
      const result = await syncMissionToLemma({
        missionState,
        candidateProfile,
      });

      // console.log('Lemma sync summary:', result);

      // console.table(
      //   result.records
      //     .filter((record) => record.action === 'created')
      //     .map((record) => ({
      //       tableName: record.tableName,
      //       externalIdField: record.externalIdField,
      //       externalId: record.externalId,
      //       recordId: record.recordId,
      //       reason: record.reason,
      //     }))
      // );

      setLemmaSyncResult(result);
    } catch (error) {
      console.error('Lemma sync failed:', error);
      setLemmaSyncError(error.message ?? 'Lemma sync failed.');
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
        </Group>
      </Alert>
    );
  }

  const hasSubmittedMockAnswer = missionState.mockAnswers.length > 0;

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

      <ScoreExplanation />

      <EvidenceRiskContrast />

      <EvidenceFitTable
        requirements={missionState.requirements}
        evidenceMatches={missionState.evidenceMatches}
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
      />

      <WorkflowTrace workflowEvents={missionState.workflowEvents} />
    </Stack>
  );
}