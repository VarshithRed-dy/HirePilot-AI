// app/src/lemma/syncMissionToLemma.js

import { getInitializedLemmaClient } from './client';
import { upsertRecord } from './recordSync';

const SYNC_KEYS = {
  candidate_profiles: 'external_profile_id',
  job_missions: 'external_mission_id',
  job_requirements: 'external_requirement_id',
  evidence_matches: 'external_evidence_id',
  mock_answers: 'external_mock_answer_id',
  workflow_events: 'external_event_id',
};

function shouldUseUpsertSync() {
  return import.meta.env.VITE_ENABLE_UPSERT_SYNC === 'true';
}

async function saveLemmaRecord({
  client,
  tableName,
  externalIdField,
  externalId,
  payload,
  onExisting = 'update',
  allowCreateFailureAsSkip = false,
}) {
  if (!shouldUseUpsertSync()) {
    throw new Error(
      'Create-only sync is disabled in V2.1. Set VITE_ENABLE_UPSERT_SYNC=true.'
    );
  }

  return upsertRecord(
    client,
    tableName,
    externalIdField,
    externalId,
    payload,
    {
      onExisting,
      allowCreateFailureAsSkip,
    }
  );
}

function addSyncResult(summary, result) {
  const action = result?.action ?? 'unknown';
  const tableName = result?.tableName ?? 'unknown_table';

  summary[action] = (summary[action] ?? 0) + 1;

  if (!summary.tableCounts[tableName]) {
    summary.tableCounts[tableName] = {
      created: 0,
      updated: 0,
      skipped: 0,
      unknown: 0,
    };
  }

  summary.tableCounts[tableName][action] =
    (summary.tableCounts[tableName][action] ?? 0) + 1;

  summary.records.push({
    tableName,
    action,
    externalIdField: result?.externalIdField,
    externalId: result?.externalId,
    recordId: result?.recordId,
    reason: result?.reason,
    callShape: result?.callShape,
  });
}

function mapCandidateProfile(candidateProfile) {
  return {
    external_profile_id: candidateProfile.id,
    name: candidateProfile.name,
    education: candidateProfile.education,
    target_roles: candidateProfile.targetRoles,
    skills: candidateProfile.skills,
    projects: candidateProfile.projects,
    known_weak_areas: candidateProfile.knownWeakAreas,
    profile_summary: `${candidateProfile.name} targeting ${candidateProfile.targetRoles?.join(', ')}`,
  };
}

function mapMission(missionState) {
  const mission = missionState.mission;

  return {
    external_mission_id: mission.id,
    candidate_profile_external_id: mission.candidateProfileId,
    company_name: mission.companyName,
    role_title: mission.roleTitle,
    company_context: mission.companyContext,
    job_description: mission.jobDescription,
    mission_status: mission.status,
    evidence_fit_score: mission.evidenceFitScore,
    interview_risk_score: mission.riskScore,
    interview_risk_level: mission.riskLevel,
    decision: mission.decision,
    next_action: mission.nextAction,
    risk_factors_json: missionState.riskFactors,
    battle_plan_json: missionState.battlePlan,
    weakness_memory_json: missionState.weaknessMemory,
    practice_plan_json: missionState.practicePlan,
  };
}

function mapRequirement(requirement, missionId, index = 0) {
  return {
    external_requirement_id:
      requirement.id ?? `requirement_${missionId}_${index}`,
    external_mission_id: missionId,
    requirement: requirement.requirement,
    importance: requirement.importance,
    category: requirement.category,
    source_text: requirement.sourceText ?? '',
  };
}

function mapEvidenceMatch(match, missionId, index = 0) {
  return {
    external_evidence_id: match.id ?? `evidence_${missionId}_${index}`,
    external_mission_id: missionId,
    external_requirement_id: match.requirementId,
    candidate_evidence: match.candidateEvidence,
    verdict: match.verdict,
    reason: match.reason,
    tags: match.tags ?? [],
  };
}

function mapMockAnswer(mockAnswer, feedback, missionId, index = 0) {
  return {
    external_mock_answer_id:
      mockAnswer.id ?? `mock_answer_${missionId}_${index}`,
    external_mission_id: missionId,
    question: mockAnswer.question,
    answer_text: mockAnswer.answerText,
    clarity_score: feedback?.clarityScore ?? null,
    technical_score: feedback?.technicalScore ?? null,
    specificity_score: feedback?.specificityScore ?? null,
    overall_feedback: feedback
      ? 'Mock answer evaluated with deterministic seeded feedback.'
      : '',
    missing_points: feedback?.missingPoints ?? [],
    improved_answer: feedback?.improvedAnswer ?? '',
    likely_followups: feedback?.likelyFollowups ?? [],
    weak_area_tags: feedback?.weakAreaTags ?? [],
  };
}

function mapWorkflowEvent(event, missionId, index = 0) {
  const workflowName = event.workflowName ?? 'unknown_workflow';
  const stepName = event.step ?? `step_${index}`;

  return {
    external_event_id:
      event.id ?? `event_${missionId}_${workflowName}_${stepName}_${index}`,
    external_mission_id: missionId,
    workflow_name: workflowName,
    step_name: stepName,
    status: event.status ?? 'completed',
    input_summary: event.inputSummary ?? '',
    output_summary: event.summary ?? event.outputSummary ?? '',
    artifact_table: event.artifactTable ?? '',
    artifact_record_id: event.artifactRecordId ?? '',
  };
}

function isLocalhostBrowserAgainstLemmaCloud() {
  const apiUrl = import.meta.env.VITE_LEMMA_API_URL;
  const hostname = window.location.hostname;

  const isLocalBrowser =
    hostname === 'localhost' ||
    hostname === '127.0.0.1';

  const isLemmaCloud = apiUrl?.includes('api.lemma.work');

  return isLocalBrowser && isLemmaCloud;
}

function logLemmaRecordsApi(client) {
  // console.log('Lemma records object:', client.records);
  // console.log('Lemma records API keys:', Object.keys(client.records ?? {}));
  // console.log('Lemma records.bulk type:', typeof client.records?.bulk);
  // console.log('Lemma records.bulk value:', client.records?.bulk);
  // console.log('Lemma records.bulk keys:', Object.keys(client.records?.bulk ?? {}));
}

export async function syncMissionToLemma({ missionState, candidateProfile }) {
  if (isLocalhostBrowserAgainstLemmaCloud()) {
    throw new Error(
      'Lemma Cloud sync is guarded in local development because browser requests from localhost are blocked by CORS. The mission workflow is still saved locally, and the same artifacts are mapped to Lemma-ready tables for candidate profiles, missions, requirements, evidence matches, mock answers, and workflow events.'
    );
  }

  if (!missionState?.mission?.id) {
    throw new Error('Cannot sync mission: missionState.mission.id is missing.');
  }

  if (!candidateProfile?.id) {
    throw new Error('Cannot sync mission: candidateProfile.id is missing.');
  }

  const client = await getInitializedLemmaClient();
  logLemmaRecordsApi(client);

  const missionId = missionState.mission.id;

  const summary = {
    ok: true,
    mode: shouldUseUpsertSync() ? 'upsert' : 'create',
    created: 0,
    updated: 0,
    skipped: 0,
    unknown: 0,
    tableCounts: {},
    records: [],
    syncedAt: new Date().toISOString(),
  };

  const candidateProfilePayload = mapCandidateProfile(candidateProfile);

  addSyncResult(
    summary,
    await saveLemmaRecord({
      client,
      tableName: 'candidate_profiles',
      externalIdField: SYNC_KEYS.candidate_profiles,
      externalId: candidateProfilePayload.external_profile_id,
      payload: candidateProfilePayload,
    })
  );

  const missionPayload = mapMission(missionState);

  addSyncResult(
    summary,
    await saveLemmaRecord({
      client,
      tableName: 'job_missions',
      externalIdField: SYNC_KEYS.job_missions,
      externalId: missionPayload.external_mission_id,
      payload: missionPayload,
    })
  );

  const requirements = missionState.requirements ?? [];

  for (const [index, requirement] of requirements.entries()) {
    const requirementPayload = mapRequirement(requirement, missionId, index);

    addSyncResult(
      summary,
      await saveLemmaRecord({
        client,
        tableName: 'job_requirements',
        externalIdField: SYNC_KEYS.job_requirements,
        externalId: requirementPayload.external_requirement_id,
        payload: requirementPayload,
      })
    );
  }

  const evidenceMatches = missionState.evidenceMatches ?? [];

  for (const [index, match] of evidenceMatches.entries()) {
    const evidencePayload = mapEvidenceMatch(match, missionId, index);

    addSyncResult(
      summary,
      await saveLemmaRecord({
        client,
        tableName: 'evidence_matches',
        externalIdField: SYNC_KEYS.evidence_matches,
        externalId: evidencePayload.external_evidence_id,
        payload: evidencePayload,
      })
    );
  }

  const mockAnswers = missionState.mockAnswers ?? [];

  for (const [index, mockAnswer] of mockAnswers.entries()) {
    const mockAnswerPayload = mapMockAnswer(
      mockAnswer,
      missionState.feedback,
      missionId,
      index
    );

    addSyncResult(
      summary,
      await saveLemmaRecord({
        client,
        tableName: 'mock_answers',
        externalIdField: SYNC_KEYS.mock_answers,
        externalId: mockAnswerPayload.external_mock_answer_id,
        payload: mockAnswerPayload,
      })
    );
  }

  const workflowEvents = missionState.workflowEvents ?? [];

  for (const [index, event] of workflowEvents.entries()) {
    const workflowEventPayload = mapWorkflowEvent(event, missionId, index);

    addSyncResult(summary, {
      action: 'skipped',
      tableName: 'workflow_events',
      externalIdField: SYNC_KEYS.workflow_events,
      externalId: workflowEventPayload.external_event_id,
      recordId: null,
      reason:
        'Deferred in V2.1 frontend sync to prevent workflow_events bulk endpoint timeout. Workflow trace remains available in app state.',
    });
  }

  return summary;
}