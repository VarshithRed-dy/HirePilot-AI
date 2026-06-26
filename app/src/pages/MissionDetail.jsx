import { Stack } from '@mantine/core';
import EvidenceFitTable from '../components/EvidenceFitTable';
import EvidenceRiskContrast from '../components/EvidenceRiskContrast';
import InterviewRiskCard from '../components/InterviewRiskCard';
import LemmaStateInspector from '../components/LemmaStateInspector';
import MissionSummary from '../components/MissionSummary';
import MockAnswerPanel from '../components/MockAnswerPanel';
import UpdatedPracticePlan from '../components/UpdatedPracticePlan';
import WeaknessMemory from '../components/WeaknessMemory';
import WorkflowTrace from '../components/WorkflowTrace';
import ScoreExplanation from '../components/ScoreExplanation';
import { sampleJob } from '../demo/sampleJob';
import {
  seededEvidenceMatches,
  seededRequirements,
  seededWeaknessMemory,
} from '../demo/seededMission';
import {
  calculateEvidenceFit,
  calculateRisk,
  getDecisionFromEvidenceFit,
  getNextAction,
  getRiskLevel,
} from '../core/scoring';

export default function MissionDetail() {
  const evidenceFitScore = calculateEvidenceFit(
    seededRequirements,
    seededEvidenceMatches
  );

  const riskScore = calculateRisk(
    seededEvidenceMatches,
    seededWeaknessMemory
  );

  const mission = {
    companyName: sampleJob.companyName,
    roleTitle: sampleJob.roleTitle,
    status: 'battle_plan_ready',
    evidenceFitScore,
    riskScore,
    decision: getDecisionFromEvidenceFit(evidenceFitScore),
    riskLevel: getRiskLevel(riskScore),
    nextAction: getNextAction({ evidenceFitScore, riskScore }),
  };

  return (
    <Stack gap="lg">
      <MissionSummary mission={mission} />
      <ScoreExplanation />
      <EvidenceRiskContrast />
      <EvidenceFitTable />
      <InterviewRiskCard />
      <MockAnswerPanel />
      <WeaknessMemory />
      <UpdatedPracticePlan />
      <LemmaStateInspector />
      <WorkflowTrace />
    </Stack>
  );
}