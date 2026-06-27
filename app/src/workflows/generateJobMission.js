import {
  calculateEvidenceFit,
  calculateRisk,
  getDecisionFromEvidenceFit,
  getNextAction,
  getRiskLevel,
} from '../core/scoring';

import {
  initialPracticePlan,
  initialWeaknessMemory,
  seededEvidenceMatches,
  seededRequirements,
} from '../demo/seededMission';

import { saveMissionToHistory } from '../storage/missionHistoryStore';

function createId(prefix) {
  if (globalThis.crypto?.randomUUID) {
    return `${prefix}_${globalThis.crypto.randomUUID()}`;
  }

  return `${prefix}_${Date.now()}`;
}

function createWorkflowEvent({
  step,
  summary,
  artifactTable = null,
  artifactRecordId = null,
}) {
  return {
    id: createId('event'),
    workflowName: 'generate_job_mission',
    step,
    status: 'completed',
    summary,
    artifactTable,
    artifactRecordId,
    createdAt: new Date().toISOString(),
  };
}

function buildRiskFactors({ evidenceMatches, weaknessMemory }) {
  const weaknessTags = new Set(
    weaknessMemory.filter((item) => item.count > 0).map((item) => item.tag)
  );

  return evidenceMatches.map((match) => {
    const hasWeakness = match.tags?.some((tag) => weaknessTags.has(tag));

    if (match.requirementId === 'req_docker') {
      return {
        id: 'risk_docker',
        area: 'Docker Compose',
        jobNeed: 'Required for local development and deployment',
        candidateEvidence: match.candidateEvidence,
        weaknessMemory: hasWeakness ? 'Known weak area' : 'No weakness yet',
        riskLevel: hasWeakness ? 'High' : 'Medium',
        reason:
          'Candidate used Docker Compose, but may fail if asked to explain service discovery, internal networking, or localhost vs service names.',
      };
    }

    if (match.requirementId === 'req_concurrency') {
      return {
        id: 'risk_concurrency',
        area: 'Concurrency',
        jobNeed: 'Important for reliable backend workflows',
        candidateEvidence: match.candidateEvidence,
        weaknessMemory: hasWeakness ? 'Known weak area' : 'No weakness yet',
        riskLevel: hasWeakness ? 'High' : 'Medium',
        reason:
          'Candidate has concurrency project evidence, but should be ready to explain race conditions and thread safety clearly.',
      };
    }

    if (match.requirementId === 'req_database') {
      return {
        id: 'risk_database',
        area: 'SQL / PostgreSQL',
        jobNeed: 'Required database skill',
        candidateEvidence: match.candidateEvidence,
        weaknessMemory: hasWeakness ? 'Known weak area' : 'No weakness yet',
        riskLevel: hasWeakness ? 'Medium-High' : 'Low',
        reason:
          'Candidate has database evidence. Main preparation need is explaining transactions and rollback with project specifics.',
      };
    }

    if (match.requirementId === 'req_cloud') {
      return {
        id: 'risk_cloud',
        area: 'AWS / Cloud',
        jobNeed: 'Nice-to-have cloud exposure',
        candidateEvidence: match.candidateEvidence,
        weaknessMemory: 'No weakness memory',
        riskLevel: 'Medium',
        reason:
          'Cloud evidence is missing, but this is only nice-to-have for the sample role.',
      };
    }

    return {
      id: `risk_${match.requirementId}`,
      area: 'Backend API',
      jobNeed: 'Required backend development skill',
      candidateEvidence: match.candidateEvidence,
      weaknessMemory: hasWeakness ? 'Known weak area' : 'No weakness yet',
      riskLevel: hasWeakness ? 'Medium-High' : 'Low',
      reason:
        'Candidate has backend project evidence and should explain architecture, routes, validation, and database flow.',
    };
  });
}

function buildBattlePlan() {
  return [
    'Explain Docker Compose networking in Inventory System.',
    'Explain docker run vs docker start.',
    'Walk through atomic order placement and rollback.',
    'Explain race condition prevention in inventory/order systems.',
    'Prepare a 60-second “why this company” answer.',
  ];
}

function buildHistoryPayload({ missionState, mission, timestamp }) {
  return {
    ...missionState,

    // Root-level dashboard fields for V2.3 mission history.
    id: mission.external_mission_id || mission.id,
    external_mission_id: mission.external_mission_id || mission.id,
    external_profile_id: mission.external_profile_id,
    roleTitle: mission.roleTitle,
    company: mission.companyName,
    companyName: mission.companyName,
    status: mission.status,
    decision: mission.decision,
    evidenceFitScore: mission.evidenceFitScore,
    interviewRiskScore: mission.riskScore,
    riskScore: mission.riskScore,
    riskLevel: mission.riskLevel,
    nextAction: mission.nextAction,
    sync_status: 'not_synced',
    last_updated_at: timestamp,
    updatedAt: timestamp,
    lastSyncedAt: null,
    lastSyncSummary: null,
  };
}

export function generateJobMission({ candidateProfile, job }) {
  const missionId = createId('mission');
  const timestamp = new Date().toISOString();

  const requirements = seededRequirements;
  const evidenceMatches = seededEvidenceMatches;
  const weaknessMemory = initialWeaknessMemory;
  const practicePlan = initialPracticePlan;

  const evidenceFitScore = calculateEvidenceFit(requirements, evidenceMatches);
  const riskScore = calculateRisk(evidenceMatches, weaknessMemory);

  const mission = {
    id: missionId,
    external_mission_id: missionId,
    candidateProfileId: candidateProfile.id,
    external_profile_id: candidateProfile.id,
    companyName: job.companyName,
    roleTitle: job.roleTitle,
    companyContext: job.companyContext,
    jobDescription: job.jobDescription,
    status: 'battle_plan_ready',
    evidenceFitScore,
    riskScore,
    decision: getDecisionFromEvidenceFit(evidenceFitScore),
    riskLevel: getRiskLevel(riskScore),
    nextAction: getNextAction({ evidenceFitScore, riskScore }),
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const riskFactors = buildRiskFactors({
    evidenceMatches,
    weaknessMemory,
  });

  const battlePlan = buildBattlePlan();

  const workflowEvents = [
    createWorkflowEvent({
      step: 'mission_created',
      summary: `Created Job Mission for ${job.companyName} ${job.roleTitle}.`,
      artifactTable: 'job_missions',
      artifactRecordId: missionId,
    }),
    createWorkflowEvent({
      step: 'candidate_profile_loaded',
      summary: `Loaded candidate profile for ${candidateProfile.name}.`,
      artifactTable: 'candidate_profiles',
      artifactRecordId: candidateProfile.id,
    }),
    createWorkflowEvent({
      step: 'requirements_extracted',
      summary: 'Extracted five job requirements from the job description.',
      artifactTable: 'job_requirements',
      artifactRecordId: missionId,
    }),
    createWorkflowEvent({
      step: 'evidence_matched',
      summary: 'Matched candidate projects and skills to job requirements.',
      artifactTable: 'evidence_matches',
      artifactRecordId: missionId,
    }),
    createWorkflowEvent({
      step: 'evidence_fit_scored',
      summary: `Calculated evidence fit score: ${evidenceFitScore}/100.`,
      artifactTable: 'job_missions',
      artifactRecordId: missionId,
    }),
    createWorkflowEvent({
      step: 'interview_risk_scored',
      summary: `Calculated interview risk score: ${riskScore}/100.`,
      artifactTable: 'risk_factors',
      artifactRecordId: missionId,
    }),
    createWorkflowEvent({
      step: 'battle_plan_created',
      summary: 'Generated prioritized interview battle plan.',
      artifactTable: 'battle_plan_items',
      artifactRecordId: missionId,
    }),
  ];

  const missionState = {
    mission,
    requirements,
    evidenceMatches,
    riskFactors,
    battlePlan,
    practicePlan,
    weaknessMemory,
    mockAnswers: [],
    feedback: null,
    workflowEvents,
  };

  saveMissionToHistory(
    buildHistoryPayload({
      missionState,
      mission,
      timestamp,
    })
  );

  return missionState;
}