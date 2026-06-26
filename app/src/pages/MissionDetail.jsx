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

export default function MissionDetail() {
  return (
    <Stack gap="lg">
      <MissionSummary />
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
