import { Button, Group, Stack } from '@mantine/core';
import { useEffect, useMemo, useState } from 'react';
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
import { sampleJob } from '../demo/sampleJob';
import {
  initialPracticePlan,
  initialWeaknessMemory,
  initialWorkflowEvents,
  seededEvidenceMatches,
  seededRequirements,
} from '../demo/seededMission';
import {
  calculateEvidenceFit,
  calculateRisk,
  getDecisionFromEvidenceFit,
  getNextAction,
  getRiskLevel,
} from '../core/scoring';
import { clearState, loadState, saveState } from '../storage/localStore';
import { evaluateMockAnswer } from '../workflows/evaluateMockAnswer';

const STORAGE_KEY = 'hirepilot.demoMission.phase3';

function createInitialMissionState() {
  return {
    mockAnswers: [],
    feedback: null,
    weaknessMemory: initialWeaknessMemory,
    practicePlan: initialPracticePlan,
    workflowEvents: initialWorkflowEvents,
    missionStatus: 'battle_plan_ready',
  };
}

export default function MissionDetail() {
  const [missionState, setMissionState] = useState(() =>
    loadState(STORAGE_KEY, createInitialMissionState())
  );

  useEffect(() => {
    saveState(STORAGE_KEY, missionState);
  }, [missionState]);

  const evidenceFitScore = useMemo(
    () => calculateEvidenceFit(seededRequirements, seededEvidenceMatches),
    []
  );

  const riskScore = useMemo(
    () => calculateRisk(seededEvidenceMatches, missionState.weaknessMemory),
    [missionState.weaknessMemory]
  );

  const mission = {
    companyName: sampleJob.companyName,
    roleTitle: sampleJob.roleTitle,
    status: missionState.missionStatus,
    evidenceFitScore,
    riskScore,
    decision: getDecisionFromEvidenceFit(evidenceFitScore),
    riskLevel: getRiskLevel(riskScore),
    nextAction: getNextAction({ evidenceFitScore, riskScore }),
  };

  function handleSubmitMockAnswer(answerText) {
    const result = evaluateMockAnswer({
      answerText,
      weaknessMemory: missionState.weaknessMemory,
    });

    setMissionState((current) => ({
      ...current,
      mockAnswers: [
        ...current.mockAnswers,
        {
          question:
            'Explain how Docker Compose networking works in your Inventory System.',
          answerText,
          createdAt: new Date().toISOString(),
        },
      ],
      feedback: result.feedback,
      weaknessMemory: result.updatedWeaknessMemory,
      practicePlan: result.updatedPracticePlan,
      workflowEvents: [
        ...current.workflowEvents,
        ...result.newWorkflowEvents,
      ],
      missionStatus: 'practice_plan_updated',
    }));
  }

  function handleResetDemo() {
    clearState(STORAGE_KEY);
    setMissionState(createInitialMissionState());
  }

  const hasSubmittedMockAnswer = missionState.mockAnswers.length > 0;

  return (
    <Stack gap="lg">
      <Group justify="flex-end">
        <Button variant="outline" color="gray" onClick={handleResetDemo}>
          Reset Demo State
        </Button>
      </Group>

      <MissionSummary mission={mission} />
      <ScoreExplanation />
      <EvidenceRiskContrast />
      <EvidenceFitTable />
      <InterviewRiskCard />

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
        mockAnswersCount={missionState.mockAnswers.length}
        workflowEventsCount={missionState.workflowEvents.length}
        weaknessMemoryCount={missionState.weaknessMemory.length}
      />

      <WorkflowTrace workflowEvents={missionState.workflowEvents} />
    </Stack>
  );
}