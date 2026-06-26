import { Alert, Button, Group, Stack } from '@mantine/core';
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
import { clearState, loadState, saveState } from '../storage/localStore';
import { DEMO_MISSION_STORAGE_KEY } from '../storage/storageKeys';
import { evaluateMockAnswer } from '../workflows/evaluateMockAnswer';

export default function MissionDetail() {
  const [missionState, setMissionState] = useState(() =>
    loadState(DEMO_MISSION_STORAGE_KEY, null)
  );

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

  function handleResetDemo() {
    clearState(DEMO_MISSION_STORAGE_KEY);
    setMissionState(null);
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
      <Group justify="flex-end">
        <Button variant="outline" color="gray" onClick={handleResetDemo}>
          Reset Demo State
        </Button>
      </Group>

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