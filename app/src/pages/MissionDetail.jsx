import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { useEffect, useState } from 'react';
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
  const [missionState, setMissionState] = useState(() =>
    loadState(DEMO_MISSION_STORAGE_KEY, null)
  );

  const [lemmaSyncStatus, setLemmaSyncStatus] = useState(null);
  const [isSyncingLemma, setIsSyncingLemma] = useState(false);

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
  }

  async function handleSyncToLemma() {
    if (!missionState) return;

    setIsSyncingLemma(true);
    setLemmaSyncStatus(null);

    try {
      const result = await syncMissionToLemma({
        missionState,
        candidateProfile,
      });

      setLemmaSyncStatus({
        type: 'success',
        message: `Synced to Lemma: ${JSON.stringify(result.created)}`,
      });
    } catch (error) {
      console.error('Lemma sync failed:', error);
    
      setLemmaSyncStatus({
        type: 'error',
        message:
          error?.message ||
          'Lemma Cloud sync is guarded in local development because browser requests from localhost are blocked by CORS. The mission workflow is still saved locally, and the same artifacts are mapped to Lemma-ready tables for candidate profiles, missions, requirements, evidence matches, mock answers, and workflow events.',
      });
    }
  }

  function handleResetDemo() {
    clearState(DEMO_MISSION_STORAGE_KEY);
    setMissionState(null);
    setLemmaSyncStatus(null);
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
          <Button onClick={handleSyncToLemma} loading={isSyncingLemma}>
            Test Lemma Sync Path
          </Button>
        </Group>

        <Button variant="outline" color="gray" onClick={handleResetDemo}>
          Reset Demo State
        </Button>
      </Group>

      {lemmaSyncStatus && (
        <Alert color={lemmaSyncStatus.type === 'success' ? 'green' : 'red'}>
          <Text size="sm">{lemmaSyncStatus.message}</Text>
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
        requirementsCount={missionState.requirements.length}
        evidenceMatchesCount={missionState.evidenceMatches.length}
        riskFactorsCount={missionState.riskFactors.length}
        battlePlanCount={missionState.battlePlan.length}
        mockAnswersCount={missionState.mockAnswers.length}
        workflowEventsCount={missionState.workflowEvents.length}
        weaknessMemoryCount={missionState.weaknessMemory.length}
      />

      <WorkflowTrace workflowEvents={missionState.workflowEvents} />
    </Stack>
  );
}