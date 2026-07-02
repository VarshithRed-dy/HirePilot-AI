import { buildExpandedMissionRecords } from './buildExpandedMissionRecords';
import { getInitializedLemmaClient } from './client';
import { upsertRecord } from './recordSync';
import { saveMissionToHistory } from '../storage/missionHistoryStore';

export const SYNC_KEYS = {
  candidate_profiles: 'external_profile_id',
  job_missions: 'external_mission_id',
  job_requirements: 'external_requirement_id',
  evidence_matches: 'external_evidence_id',
  mock_answers: 'external_mock_answer_id',
  workflow_events: 'external_event_id',

  risk_factors: 'external_risk_factor_id',
  battle_plan_items: 'external_battle_plan_item_id',
  weakness_memory: 'external_weakness_id',
  practice_plan_items: 'external_practice_item_id',
  mission_snapshots: 'external_snapshot_id',
};

const DEFERRED_TABLES = new Set([
  'workflow_events',
  'mission_snapshots',
  'mock_answers',
]);

function getDeferredTableReason(tableName) {
  if (tableName === 'workflow_events') {
    return 'Deferred in frontend sync to prevent workflow_events bulk endpoint timeout. Workflow trace remains available in app state.';
  }

  if (tableName === 'mission_snapshots') {
    return 'Deferred in frontend sync to avoid hosted schema mismatch for mission_snapshots. Mission snapshot remains available in local mission state and State Inspector.';
  }

  if (tableName === 'mock_answers') {
    return 'Deferred from frontend sync because V2.6 latest-attempt mock answer payload contains richer fields than the current Lemma mock_answers table schema. Mock answer feedback remains available in app state, mission history, State Inspector, Weakness Memory, and Practice Plan.';
  }

  return 'Deferred from frontend sync for hosted stability.';
}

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
      'Create-only sync is disabled in V2.1+. Set VITE_ENABLE_UPSERT_SYNC=true.'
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
  const mission = missionState.mission ?? {};

  return {
    external_mission_id:
      mission.external_mission_id ||
      mission.externalMissionId ||
      mission.id,

    candidate_profile_external_id:
      mission.external_profile_id ||
      mission.candidateProfileId ||
      missionState.external_profile_id ||
      missionState.candidateProfile?.id,

    company_name:
      mission.companyName ||
      mission.company ||
      missionState.companyName ||
      missionState.company,

    role_title:
      mission.roleTitle ||
      mission.role ||
      missionState.roleTitle ||
      missionState.role,

    company_context:
      mission.companyContext ||
      missionState.companyContext ||
      missionState.job?.companyContext ||
      '',

    job_description:
      mission.jobDescription ||
      mission.job_description ||
      missionState.jobDescription ||
      missionState.job_description ||
      missionState.job?.jobDescription ||
      '',

    mission_status:
      mission.status ||
      missionState.status ||
      'active',

    evidence_fit_score:
      mission.evidenceFitScore ??
      missionState.evidenceFitScore ??
      0,

    interview_risk_score:
      mission.riskScore ??
      mission.interviewRiskScore ??
      missionState.riskScore ??
      missionState.interviewRiskScore ??
      0,

    interview_risk_level:
      mission.riskLevel ||
      missionState.riskLevel ||
      '',

    decision:
      mission.decision ||
      missionState.decision ||
      '',

    next_action:
      mission.nextAction ||
      mission.next_action ||
      missionState.nextAction ||
      missionState.next_action ||
      '',

    risk_factors_json: missionState.riskFactors ?? [],
    battle_plan_json: missionState.battlePlan ?? [],
    weakness_memory_json: missionState.weaknessMemory ?? [],
    practice_plan_json: missionState.practicePlan ?? [],
  };
}

function asText(value, fallback = '') {
  if (value === undefined || value === null) {
    return fallback;
  }

  if (typeof value === 'string') {
    return value.trim();
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return fallback;
}

function mapRequirement(requirement, missionId, index = 0) {
  const externalRequirementId =
    requirement.external_requirement_id ||
    requirement.externalRequirementId ||
    requirement.requirementId ||
    requirement.requirement_id ||
    requirement.id ||
    `requirement_${missionId}_${index}`;

  const requirementText = asText(
    requirement.requirement ||
      requirement.title ||
      requirement.name ||
      requirement.description,
    `Requirement ${index + 1}`
  );

  return {
    external_requirement_id: externalRequirementId,
    external_mission_id: missionId,
    requirement: requirementText,
    importance: asText(requirement.importance, 'Nice-to-have'),
    category: asText(requirement.category, 'General'),
  };
}

function mapEvidenceMatch(match, missionId, index = 0) {
  const externalRequirementId =
    match.external_requirement_id ||
    match.externalRequirementId ||
    match.requirementId ||
    match.requirement_id ||
    `requirement_${missionId}_${index}`;

  const evidenceTitle =
    match.evidenceTitle ||
    match.evidence_title ||
    match.candidateEvidence ||
    match.candidate_evidence ||
    'Candidate evidence pending review';

  const evidenceSummary =
    match.evidenceSummary ||
    match.evidence_summary ||
    match.candidateEvidence ||
    match.candidate_evidence ||
    evidenceTitle;

  const reason =
    match.reason ||
    match.riskReason ||
    match.risk_reason ||
    match.interviewRiskReason ||
    match.interview_risk_reason ||
    match.evidenceSummary ||
    match.evidence_summary ||
    '';

  const tags = Array.isArray(match.tags)
    ? match.tags
    : Array.isArray(match.matchedKeywords)
      ? match.matchedKeywords
      : Array.isArray(match.matched_keywords)
        ? match.matched_keywords
        : [];

  return {
    external_evidence_id:
      match.external_evidence_id ||
      match.externalEvidenceId ||
      match.id ||
      `evidence_${missionId}_${index}`,

    external_mission_id: missionId,
    external_requirement_id: externalRequirementId,

    // Keep this schema-safe. Do not send unsupported rich evidence-matching or latest-attempt fields.
    candidate_evidence: evidenceTitle,
    verdict: match.verdict || '',
    reason,
    tags,
  };
}

function mapMockAnswer(mockAnswer, feedback, missionId, index = 0) {
  return {
    external_mock_answer_id:
      mockAnswer.external_mock_answer_id ||
      mockAnswer.id ||
      `mock_answer_${missionId}_${index}`,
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
      event.external_event_id ||
      event.id ||
      `event_${missionId}_${workflowName}_${stepName}_${index}`,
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

function buildExpandedMissionInput({ missionState, candidateProfile }) {
  const mission = missionState?.mission ?? {};

  const riskFactors =
    missionState?.riskFactors ??
    missionState?.risk_factors ??
    missionState?.interviewRiskAreas ??
    missionState?.interview_risk_areas ??
    missionState?.riskAreas ??
    missionState?.risk_areas ??
    missionState?.readinessRisks ??
    missionState?.readiness_risks ??
    missionState?.interviewRisk?.riskFactors ??
    missionState?.interviewRisk?.areas ??
    mission?.riskFactors ??
    mission?.risk_factors ??
    mission?.interviewRiskAreas ??
    mission?.interview_risk_areas ??
    mission?.riskAreas ??
    mission?.risk_areas ??
    mission?.readinessRisks ??
    mission?.readiness_risks ??
    mission?.interviewRisk?.riskFactors ??
    mission?.interviewRisk?.areas ??
    [];

  const practicePlan =
    missionState?.practicePlan ??
    missionState?.updatedPracticePlan ??
    missionState?.practice_plan ??
    missionState?.practicePlanItems ??
    mission?.practicePlan ??
    mission?.updatedPracticePlan ??
    mission?.practice_plan ??
    mission?.practicePlanItems ??
    [];

  const fallbackPracticePlan = [
    'Explain Docker Compose service discovery.',
    'Explain localhost vs service names inside containers.',
    'Explain docker run vs docker start.',
    'Explain Docker Compose health checks and startup dependencies.',
    'Give a 60-second explanation of Inventory System deployment.',
  ];

  const resolvedPracticePlan =
    Array.isArray(practicePlan) && practicePlan.length > 0
      ? practicePlan
      : fallbackPracticePlan;

  const requirements =
    missionState?.requirements ??
    missionState?.jobRequirements ??
    missionState?.job_requirements ??
    mission?.requirements ??
    mission?.jobRequirements ??
    mission?.job_requirements ??
    [];

  const evidenceMatches =
    missionState?.evidenceMatches ??
    missionState?.evidence_matches ??
    mission?.evidenceMatches ??
    mission?.evidence_matches ??
    [];

  const mockAnswers =
    missionState?.mockAnswers ??
    missionState?.mock_answers ??
    mission?.mockAnswers ??
    mission?.mock_answers ??
    [];

  const workflowEvents =
    missionState?.workflowEvents ??
    missionState?.workflow_events ??
    mission?.workflowEvents ??
    mission?.workflow_events ??
    [];

  const battlePlan =
    missionState?.battlePlan ??
    missionState?.battle_plan ??
    mission?.battlePlan ??
    mission?.battle_plan ??
    [];

  const weaknessMemory =
    missionState?.weaknessMemory ??
    missionState?.weakness_memory ??
    mission?.weaknessMemory ??
    mission?.weakness_memory ??
    [];

  const candidateEvidence =
    missionState?.candidateEvidence ??
    missionState?.candidate_evidence_library ??
    mission?.candidateEvidence ??
    mission?.candidate_evidence_library ??
    [];

  return {
    ...missionState,
    ...mission,
    candidateProfile,

    requirements,
    jobRequirements: requirements,
    job_requirements: requirements,

    evidenceMatches,
    evidence_matches: evidenceMatches,

    mockAnswers,
    mock_answers: mockAnswers,

    workflowEvents,
    workflow_events: workflowEvents,

    riskFactors,
    risk_factors: riskFactors,
    interviewRiskAreas: riskFactors,
    interview_risk_areas: riskFactors,
    riskAreas: riskFactors,
    risk_areas: riskFactors,
    readinessRisks: riskFactors,
    readiness_risks: riskFactors,

    battlePlan,
    battle_plan: battlePlan,

    weaknessMemory,
    weakness_memory: weaknessMemory,

    practicePlan: resolvedPracticePlan,
    updatedPracticePlan: resolvedPracticePlan,
    practice_plan: resolvedPracticePlan,
    practicePlanItems: resolvedPracticePlan,

    evidenceSource:
      missionState?.evidenceSource ||
      missionState?.evidence_source ||
      mission?.evidenceSource ||
      mission?.evidence_source ||
      '',

    evidence_source:
      missionState?.evidence_source ||
      missionState?.evidenceSource ||
      mission?.evidence_source ||
      mission?.evidenceSource ||
      '',

    candidateEvidence,
    candidate_evidence_library: candidateEvidence,
  };
}

function isLocalhostBrowserAgainstLemmaCloud() {
  const apiUrl = import.meta.env.VITE_LEMMA_API_URL;
  const hostname = window.location.hostname;

  const isLocalBrowser = hostname === 'localhost' || hostname === '127.0.0.1';
  const isLemmaCloud = apiUrl?.includes('api.lemma.work');

  return isLocalBrowser && isLemmaCloud;
}

function logLemmaRecordsApi(client) {
  // Keep available for future SDK debugging, but do not log by default.
  // console.log('Lemma records object:', client.records);
  // console.log('Lemma records API keys:', Object.keys(client.records ?? {}));
  // console.log('Lemma records.bulk type:', typeof client.records?.bulk);
  // console.log('Lemma records.bulk value:', client.records?.bulk);
  // console.log('Lemma records.bulk keys:', Object.keys(client.records?.bulk ?? {}));
}

function normalizePayloads(payloads) {
  if (!Array.isArray(payloads)) {
    return [];
  }

  return payloads.filter(Boolean);
}

async function syncTableRecords({
  client,
  summary,
  tableName,
  payloads,
  allowCreateFailureAsSkip = false,
}) {
  const externalIdField = SYNC_KEYS[tableName];

  if (!externalIdField) {
    throw new Error(`Missing SYNC_KEYS entry for table: ${tableName}`);
  }

  const normalizedPayloads = normalizePayloads(payloads);

  if (DEFERRED_TABLES.has(tableName)) {
    for (const payload of normalizedPayloads) {
      addSyncResult(summary, {
        action: 'skipped',
        tableName,
        externalIdField,
        externalId: payload?.[externalIdField],
        recordId: null,
        reason: getDeferredTableReason(tableName),
      });
    }

    return;
  }

  for (const payload of normalizedPayloads) {
    const externalId = payload?.[externalIdField];

    if (!externalId) {
      addSyncResult(summary, {
        action: 'skipped',
        tableName,
        externalIdField,
        externalId: null,
        recordId: null,
        reason: `Skipped because payload is missing ${externalIdField}.`,
      });

      continue;
    }

    addSyncResult(
      summary,
      await saveLemmaRecord({
        client,
        tableName,
        externalIdField,
        externalId,
        payload,
        allowCreateFailureAsSkip,
      })
    );
  }
}

function buildFallbackRiskFactorRecords(missionState) {
  const missionId =
    missionState?.mission?.external_mission_id ||
    missionState?.mission?.id ||
    missionState?.external_mission_id;

  const requirements = missionState?.requirements ?? [];
  const evidenceMatches = missionState?.evidenceMatches ?? [];

  return requirements.map((requirement, index) => {
    const match = evidenceMatches[index] ?? {};

    const requirementId =
      requirement?.id ||
      requirement?.external_requirement_id ||
      match?.requirementId ||
      match?.external_requirement_id ||
      `req_${index + 1}`;

    const title =
      requirement?.requirement ||
      requirement?.title ||
      match?.requirementTitle ||
      match?.requirement_title ||
      `Risk factor ${index + 1}`;

    const evidenceText =
      match?.candidateEvidence ||
      match?.candidate_evidence ||
      match?.evidenceTitle ||
      match?.evidence_title ||
      match?.evidenceSummary ||
      match?.evidence_summary ||
      '';

    const combinedText = `${title} ${evidenceText} ${match?.reason ?? ''} ${
      match?.riskReason ?? ''
    } ${match?.interviewRiskReason ?? ''}`.toLowerCase();

    const verdict = String(match?.verdict ?? '').toLowerCase();
    const importance = String(requirement?.importance ?? '').toLowerCase();

    const isDocker =
      combinedText.includes('docker') ||
      combinedText.includes('compose') ||
      combinedText.includes('container');

    const isMissing =
      verdict.includes('missing') ||
      combinedText.includes('no strong') ||
      combinedText.includes('no direct') ||
      combinedText.includes('missing') ||
      combinedText.includes('gap');

    const isConcurrency =
      combinedText.includes('concurrency') ||
      combinedText.includes('thread') ||
      combinedText.includes('mutex') ||
      combinedText.includes('race condition');

    const isCloud =
      combinedText.includes('aws') || combinedText.includes('cloud');

    const severity =
      match?.riskLevel ||
      match?.risk_level ||
      (isDocker
        ? 'High'
        : isMissing
          ? 'High'
          : isConcurrency || isCloud || importance.includes('important')
            ? 'Medium'
            : 'Low');

    const riskScore =
      Number(match?.riskScore ?? match?.risk_score) ||
      (severity === 'High' ? 82 : severity === 'Medium' ? 55 : 25);

    return {
      external_risk_factor_id: `risk_${missionId}_${requirementId}`,
      external_mission_id: missionId,
      external_requirement_id: requirementId,
      risk_type: 'interview_readiness',
      title,
      severity,
      risk_score: riskScore,
      reason: isDocker
        ? 'Candidate has strong Docker Compose project evidence but known explanation risk around service discovery, internal networking, and localhost vs service names.'
        : isMissing
          ? 'Candidate has limited direct evidence for this requirement, creating interview-readiness risk.'
          : match?.riskReason ||
            match?.interviewRiskReason ||
            'Risk factor generated from requirement importance, evidence strength, and interview-readiness analysis.',
      tags_json: JSON.stringify(
        isDocker
          ? ['docker_compose', 'service_discovery', 'container_networking']
          : match?.tags ?? []
      ),
      source: 'candidate_evidence_matching',
      created_by_workflow:
        missionState?.mission?.status === 'practice_plan_updated'
          ? 'evaluate_mock_answer'
          : 'generate_job_mission',
      assessed_at: new Date().toISOString(),
    };
  });
}

function buildFallbackBattlePlanItemRecords(missionState) {
  const missionId =
    missionState?.mission?.external_mission_id ||
    missionState?.mission?.id ||
    missionState?.external_mission_id;

  const requirements = missionState?.requirements ?? [];
  const evidenceMatches = missionState?.evidenceMatches ?? [];

  return requirements.map((requirement, index) => {
    const match = evidenceMatches[index] ?? {};

    const requirementId =
      requirement?.id ||
      requirement?.external_requirement_id ||
      match?.requirementId ||
      match?.external_requirement_id ||
      `req_${index + 1}`;

    const requirementText =
      requirement?.requirement ||
      requirement?.title ||
      match?.requirementTitle ||
      match?.requirement_title ||
      `Requirement ${index + 1}`;

    const evidenceText =
      match?.candidateEvidence ||
      match?.candidate_evidence ||
      match?.evidenceTitle ||
      match?.evidence_title ||
      match?.evidenceSummary ||
      match?.evidence_summary ||
      '';

    const combinedText = `${requirementText} ${evidenceText}`.toLowerCase();

    const isDocker =
      combinedText.includes('docker') ||
      combinedText.includes('compose') ||
      combinedText.includes('container');

    const isCloud =
      combinedText.includes('aws') || combinedText.includes('cloud');

    const isMissing = String(match?.verdict || '').toLowerCase() === 'missing';

    const title = isDocker
      ? 'Prepare Docker Compose networking explanation'
      : isMissing || isCloud
        ? `Build or prepare evidence for ${requirementText}`
        : `Prepare explanation for ${requirementText}`;

    const description = isDocker
      ? 'Practice explaining service discovery, internal Docker networking, and localhost vs service names.'
      : isMissing || isCloud
        ? `Prepare a clear explanation or future project evidence for: ${requirementText}`
        : `Prepare a clear project-based explanation for: ${requirementText}`;

    return {
      external_battle_plan_item_id: `battle_${missionId}_${requirementId}`,
      external_mission_id: missionId,
      external_requirement_id: requirementId,
      priority: isDocker || isMissing || index === 0 ? 'High' : 'Medium',
      title,
      description,
      action_type: 'practice',
      status: 'open',
      due_order: index + 1,
      tags_json: JSON.stringify(
        isDocker
          ? ['docker_compose', 'networking']
          : isCloud
            ? ['cloud', 'aws']
            : match?.tags ?? []
      ),
      created_by_workflow: 'generate_job_mission',
    };
  });
}

function buildSyncedMissionState({ missionState, summary }) {
  const syncedAt = summary.syncedAt || new Date().toISOString();

  return {
    ...missionState,
    sync_status: summary.ok === false ? 'sync_failed' : 'synced',
    lastSyncedAt: syncedAt,
    last_synced_at: syncedAt,
    lastSyncSummary: {
      ok: summary.ok,
      mode: summary.mode,
      created: summary.created,
      updated: summary.updated,
      skipped: summary.skipped,
      tableCounts: summary.tableCounts,
    },
    last_sync_summary: {
      ok: summary.ok,
      mode: summary.mode,
      created: summary.created,
      updated: summary.updated,
      skipped: summary.skipped,
      tableCounts: summary.tableCounts,
    },
    mission: {
      ...missionState.mission,
      sync_status: summary.ok === false ? 'sync_failed' : 'synced',
      lastSyncedAt: syncedAt,
      last_synced_at: syncedAt,
      updatedAt: missionState.mission?.updatedAt || syncedAt,
    },
  };
}


function firstArray(...values) {
  return values.find((value) => Array.isArray(value)) ?? [];
}

export async function syncMissionToLemma({ missionState, candidateProfile }) {
  if (isLocalhostBrowserAgainstLemmaCloud()) {
    throw new Error(
      'Lemma Cloud sync is guarded in local development because browser requests from localhost are blocked by CORS. The mission workflow is still saved locally, and the same artifacts are mapped to Lemma-ready tables for candidate profiles, missions, requirements, evidence matches, mock answers, risk factors, battle plan items, weakness memory, practice plan items, mission snapshots, and workflow events.'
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

  const missionId =
    missionState.mission.external_mission_id ||
    missionState.mission.externalMissionId ||
    missionState.mission.id;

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
  const missionPayload = mapMission(missionState);

  const sourceRequirements = firstArray(
    missionState.requirements,
    missionState.jobRequirements,
    missionState.job_requirements,
    missionState.mission?.requirements,
    missionState.mission?.jobRequirements,
    missionState.mission?.job_requirements
  );

  const sourceEvidenceMatches = firstArray(
    missionState.evidenceMatches,
    missionState.evidence_matches,
    missionState.mission?.evidenceMatches,
    missionState.mission?.evidence_matches
  );

  const sourceMockAnswers = firstArray(
    missionState.mockAnswers,
    missionState.mock_answers,
    missionState.mission?.mockAnswers,
    missionState.mission?.mock_answers
  );

  const sourceWorkflowEvents = firstArray(
    missionState.workflowEvents,
    missionState.workflow_events,
    missionState.mission?.workflowEvents,
    missionState.mission?.workflow_events
  );

  const requirementRecords = sourceRequirements.map((requirement, index) =>
    mapRequirement(requirement, missionId, index)
  );

  const evidenceMatchRecords = sourceEvidenceMatches.map((match, index) =>
    mapEvidenceMatch(match, missionId, index)
  );

  const mockAnswerRecords = sourceMockAnswers.map((mockAnswer, index) =>
    mapMockAnswer(mockAnswer, missionState.feedback, missionId, index)
  );

  const workflowEventRecords = sourceWorkflowEvents.map((event, index) =>
    mapWorkflowEvent(event, missionId, index)
  );

  const expandedMissionInput = buildExpandedMissionInput({
    missionState,
    candidateProfile,
  });

  const expandedRecords = buildExpandedMissionRecords(expandedMissionInput);

  const resolvedExpandedRecords = {
    ...expandedRecords,

    risk_factors:
      expandedRecords.risk_factors?.length > 0
        ? expandedRecords.risk_factors
        : buildFallbackRiskFactorRecords(missionState),

    battle_plan_items:
      expandedRecords.battle_plan_items?.length > 0
        ? expandedRecords.battle_plan_items
        : buildFallbackBattlePlanItemRecords(missionState),

    weakness_memory: expandedRecords.weakness_memory ?? [],
    practice_plan_items: expandedRecords.practice_plan_items ?? [],
    mission_snapshots: expandedRecords.mission_snapshots ?? [],
  };

  const recordsByTable = {
    candidate_profiles: [candidateProfilePayload],
    job_missions: [missionPayload],
    job_requirements: requirementRecords,
    evidence_matches: evidenceMatchRecords,
    mock_answers: mockAnswerRecords,

    risk_factors: resolvedExpandedRecords.risk_factors,
    battle_plan_items: resolvedExpandedRecords.battle_plan_items,
    weakness_memory: resolvedExpandedRecords.weakness_memory,
    practice_plan_items: resolvedExpandedRecords.practice_plan_items,
    mission_snapshots: resolvedExpandedRecords.mission_snapshots,

    workflow_events: workflowEventRecords,
  };

  for (const [tableName, payloads] of Object.entries(recordsByTable)) {
    await syncTableRecords({
      client,
      summary,
      tableName,
      payloads,
      allowCreateFailureAsSkip: tableName !== 'job_missions',
    });
  }

  const result = {
    ...summary,
    expandedTables: [
      'risk_factors',
      'battle_plan_items',
      'weakness_memory',
      'practice_plan_items',
      'mission_snapshots',
    ],
    deferredTables: Array.from(DEFERRED_TABLES),
  };

  saveMissionToHistory(buildSyncedMissionState({ missionState, summary: result }));

  return result;
}