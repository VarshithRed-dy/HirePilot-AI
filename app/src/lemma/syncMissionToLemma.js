import { getInitializedLemmaClient } from './client';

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

function mapRequirement(requirement, missionId) {
  return {
    external_requirement_id: requirement.id,
    external_mission_id: missionId,
    requirement: requirement.requirement,
    importance: requirement.importance,
    category: requirement.category,
    source_text: requirement.sourceText ?? '',
  };
}

function mapEvidenceMatch(match, missionId) {
  return {
    external_evidence_id: match.id,
    external_mission_id: missionId,
    external_requirement_id: match.requirementId,
    candidate_evidence: match.candidateEvidence,
    verdict: match.verdict,
    reason: match.reason,
    tags: match.tags ?? [],
  };
}

function mapMockAnswer(mockAnswer, feedback, missionId) {
  return {
    external_mock_answer_id: mockAnswer.id,
    external_mission_id: missionId,
    question: mockAnswer.question,
    answer_text: mockAnswer.answerText,
    clarity_score: feedback?.clarityScore ?? null,
    technical_score: feedback?.technicalScore ?? null,
    specificity_score: feedback?.specificityScore ?? null,
    overall_feedback: feedback ? 'Mock answer evaluated with deterministic seeded feedback.' : '',
    missing_points: feedback?.missingPoints ?? [],
    improved_answer: feedback?.improvedAnswer ?? '',
    likely_followups: feedback?.likelyFollowups ?? [],
    weak_area_tags: feedback?.weakAreaTags ?? [],
  };
}

function mapWorkflowEvent(event, missionId) {
  return {
    external_event_id: event.id ?? `${event.workflowName}_${event.step}_${Date.now()}`,
    external_mission_id: missionId,
    workflow_name: event.workflowName ?? 'unknown_workflow',
    step_name: event.step,
    status: event.status ?? 'completed',
    input_summary: '',
    output_summary: event.summary,
    artifact_table: event.artifactTable ?? '',
    artifact_record_id: event.artifactRecordId ?? '',
  };
}

async function createRecord(client, tableName, payload) {
  console.log('Creating Lemma record:', tableName, payload);
  console.log('Lemma records API methods:', Object.keys(client.records || {}));

  if (client.records?.create) {
    return client.records.create(tableName, payload);
  }

  if (client.records?.insert) {
    return client.records.insert(tableName, payload);
  }

  throw new Error('No supported Lemma record create method found on client.records');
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

export async function syncMissionToLemma({ missionState, candidateProfile }) {
  if (isLocalhostBrowserAgainstLemmaCloud()) {
    throw new Error(
      'Lemma Cloud sync is guarded in local development because browser requests from localhost are blocked by CORS. The mission workflow is still saved locally, and the same artifacts are mapped to Lemma-ready tables for candidate profiles, missions, requirements, evidence matches, mock answers, and workflow events.'
    );
  }

  const client = await getInitializedLemmaClient();
  const missionId = missionState.mission.id;

  const created = {
    candidate_profiles: 0,
    job_missions: 0,
    job_requirements: 0,
    evidence_matches: 0,
    mock_answers: 0,
    workflow_events: 0,
  };

  await createRecord(client, 'candidate_profiles', mapCandidateProfile(candidateProfile));
  created.candidate_profiles += 1;

  await createRecord(client, 'job_missions', mapMission(missionState));
  created.job_missions += 1;

  for (const requirement of missionState.requirements) {
    await createRecord(client, 'job_requirements', mapRequirement(requirement, missionId));
    created.job_requirements += 1;
  }

  for (const match of missionState.evidenceMatches) {
    await createRecord(client, 'evidence_matches', mapEvidenceMatch(match, missionId));
    created.evidence_matches += 1;
  }

  for (const mockAnswer of missionState.mockAnswers) {
    await createRecord(
      client,
      'mock_answers',
      mapMockAnswer(mockAnswer, missionState.feedback, missionId)
    );
    created.mock_answers += 1;
  }

  for (const event of missionState.workflowEvents) {
    await createRecord(client, 'workflow_events', mapWorkflowEvent(event, missionId));
    created.workflow_events += 1;
  }

  return {
    ok: true,
    created,
    syncedAt: new Date().toISOString(),
  };
}
