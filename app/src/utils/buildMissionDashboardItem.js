const safeArray = (value) => (Array.isArray(value) ? value : []);

const getMissionRoot = (mission) => mission?.mission || mission || {};

const getMissionExternalId = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.external_mission_id ||
    root?.externalMissionId ||
    root?.id ||
    mission?.external_mission_id ||
    mission?.externalMissionId ||
    mission?.id ||
    'mission_unknown'
  );
};

const getCompany = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.company ||
    root?.companyName ||
    mission?.company ||
    mission?.companyName ||
    mission?.job?.company ||
    mission?.job?.companyName ||
    'Unknown Company'
  );
};

const getRole = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.role ||
    root?.roleTitle ||
    root?.jobTitle ||
    mission?.role ||
    mission?.roleTitle ||
    mission?.jobTitle ||
    mission?.job?.title ||
    mission?.job?.roleTitle ||
    'Job Mission'
  );
};

const getEvidenceFitScore = (mission) => {
  const root = getMissionRoot(mission);

  return Number(
    root?.evidenceFitScore ??
      mission?.evidenceFitScore ??
      mission?.scores?.evidenceFit ??
      mission?.evidenceFit?.score ??
      0
  );
};

const getInterviewRiskScore = (mission) => {
  const root = getMissionRoot(mission);

  return Number(
    root?.interviewRiskScore ??
      root?.riskScore ??
      mission?.interviewRiskScore ??
      mission?.riskScore ??
      mission?.scores?.interviewRisk ??
      mission?.interviewRisk?.score ??
      0
  );
};

const getRiskLevel = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.riskLevel ||
    mission?.riskLevel ||
    mission?.interviewRisk?.level ||
    mission?.interviewRiskLevel ||
    'Unknown'
  );
};

const getDecision = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.decision ||
    mission?.decision ||
    mission?.applyDecision ||
    mission?.recommendation ||
    'Review'
  );
};

const getNextAction = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.nextAction ||
    root?.next_action ||
    mission?.nextAction ||
    mission?.next_action ||
    mission?.interviewRisk?.nextAction ||
    'Review this mission and continue practice.'
  );
};

const getTopWeakness = (mission) => {
  const weaknessMemory =
    mission?.weaknessMemory ||
    mission?.weakness_memory ||
    mission?.mission?.weaknessMemory ||
    mission?.mission?.weakness_memory;

  if (Array.isArray(weaknessMemory) && weaknessMemory.length > 0) {
    const sorted = [...weaknessMemory].sort(
      (a, b) => Number(b?.count ?? 0) - Number(a?.count ?? 0)
    );

    return (
      sorted[0]?.label ||
      sorted[0]?.tag ||
      sorted[0]?.weakness_tag ||
      'Practice gap'
    );
  }

  if (weaknessMemory && typeof weaknessMemory === 'object') {
    const entries = Object.entries(weaknessMemory);

    if (entries.length > 0) {
      const [tag] = entries.sort(([, a], [, b]) => {
        const aCount = typeof a === 'number' ? a : Number(a?.count ?? 0);
        const bCount = typeof b === 'number' ? b : Number(b?.count ?? 0);
        return bCount - aCount;
      })[0];

      return tag;
    }
  }

  return 'No weakness captured yet';
};

const getRequirementSource = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.requirementSource ||
    root?.requirement_source ||
    mission?.requirementSource ||
    mission?.requirement_source ||
    mission?.extractionMode ||
    mission?.extraction_mode ||
    'seeded_demo'
  );
};

const getExtractionMode = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.extractionMode ||
    root?.extraction_mode ||
    mission?.extractionMode ||
    mission?.extraction_mode ||
    null
  );
};

const getJobDescription = (mission) => {
  const root = getMissionRoot(mission);

  return (
    root?.jobDescription ||
    root?.job_description ||
    mission?.jobDescription ||
    mission?.job_description ||
    mission?.job?.jobDescription ||
    ''
  );
};

export function buildMissionDashboardItem(mission, overrides = {}) {
  const root = getMissionRoot(mission);

  const requirements = safeArray(
    mission?.requirements ||
      mission?.jobRequirements ||
      mission?.job_requirements ||
      root?.requirements ||
      root?.jobRequirements
  );

  const evidenceMatches = safeArray(
    mission?.evidenceMatches ||
      mission?.evidence_matches ||
      root?.evidenceMatches ||
      root?.evidence_matches
  );

  const mockAnswers = safeArray(
    mission?.mockAnswers ||
      mission?.mock_answers ||
      root?.mockAnswers ||
      root?.mock_answers
  );

  const workflowEvents = safeArray(
    mission?.workflowEvents ||
      mission?.workflow_events ||
      root?.workflowEvents ||
      root?.workflow_events
  );

  const practicePlan = safeArray(
    mission?.practicePlan ||
      mission?.updatedPracticePlan ||
      mission?.practice_plan ||
      root?.practicePlan ||
      root?.updatedPracticePlan
  );

  const weaknessMemory =
    mission?.weaknessMemory ||
    mission?.weakness_memory ||
    root?.weaknessMemory ||
    root?.weakness_memory;

  const expandedCounts = mission?.expandedCounts || mission?.v2ArtifactCounts || {};

  const evidenceFitScore = getEvidenceFitScore(mission);
  const interviewRiskScore = getInterviewRiskScore(mission);

  const requirementSource = getRequirementSource(mission);
  const extractionMode = getExtractionMode(mission);
  const jobDescription = getJobDescription(mission);

  const missionId = getMissionExternalId(mission);
  const company = getCompany(mission);
  const role = getRole(mission);
  const status = root?.status || mission?.status || mission?.missionStatus || 'active';

  const weaknessCount =
    expandedCounts?.weakness_memory ??
    (Array.isArray(weaknessMemory)
      ? weaknessMemory.length
      : weaknessMemory
        ? Object.keys(weaknessMemory).length
        : 0);

  return {
    // V2.3 dashboard shape
    missionId,
    roleTitle: role,
    company,
    status,
    decision: getDecision(mission),
    evidenceFitScore,
    interviewRiskScore,
    riskLevel: getRiskLevel(mission),
    topWeakness: getTopWeakness(mission),
    nextAction: getNextAction(mission),
    lastSyncedAt:
      overrides?.lastSyncedAt ||
      mission?.lastSyncedAt ||
      mission?.last_synced_at ||
      root?.lastSyncedAt ||
      null,
    lastSyncSummary:
      overrides?.lastSyncSummary ||
      mission?.lastSyncSummary ||
      mission?.last_sync_summary ||
      root?.lastSyncSummary ||
      null,
    updatedAt:
      overrides?.updatedAt ||
      overrides?.last_updated_at ||
      mission?.updatedAt ||
      mission?.last_updated_at ||
      root?.updatedAt ||
      new Date().toISOString(),

    // V2.4 extraction metadata
    requirementSource,
    requirement_source: requirementSource,
    extractionMode,
    extraction_mode: extractionMode,
    hasJobDescription: Boolean(jobDescription),
    jobDescriptionLength: jobDescription.length,

    // Counts
    requirementCount: requirements.length,
    evidenceMatchCount: evidenceMatches.length,
    mockAnswerCount: mockAnswers.length,
    workflowEventCount: workflowEvents.length,

    riskFactorCount:
      expandedCounts?.risk_factors ?? mission?.riskFactors?.length ?? 0,

    battlePlanItemCount:
      expandedCounts?.battle_plan_items ??
      mission?.battlePlanItems?.length ??
      mission?.battlePlan?.length ??
      0,

    weaknessCount,

    practicePlanItemCount:
      expandedCounts?.practice_plan_items ?? practicePlan.length,

    missionSnapshotCount:
      expandedCounts?.mission_snapshots ?? mission?.missionSnapshots?.length ?? 0,

    syncStatus:
      overrides?.syncStatus ||
      overrides?.sync_status ||
      mission?.syncStatus ||
      mission?.sync_status ||
      'not_synced',

    // Backward-compatible old dashboard shape
    external_mission_id: missionId,
    role,
    mission_status: status,
    evidence_fit_score: evidenceFitScore,
    interview_risk_score: interviewRiskScore,
    risk_level: getRiskLevel(mission),
    next_action: getNextAction(mission),
    top_weakness: getTopWeakness(mission),
    requirement_count: requirements.length,
    evidence_match_count: evidenceMatches.length,
    mock_answer_count: mockAnswers.length,
    workflow_event_count: workflowEvents.length,
    risk_factor_count:
      expandedCounts?.risk_factors ?? mission?.riskFactors?.length ?? 0,
    battle_plan_item_count:
      expandedCounts?.battle_plan_items ??
      mission?.battlePlanItems?.length ??
      mission?.battlePlan?.length ??
      0,
    weakness_count: weaknessCount,
    practice_plan_item_count:
      expandedCounts?.practice_plan_items ?? practicePlan.length,
    mission_snapshot_count:
      expandedCounts?.mission_snapshots ?? mission?.missionSnapshots?.length ?? 0,
    sync_status:
      overrides?.sync_status ||
      mission?.sync_status ||
      mission?.syncStatus ||
      'not_synced',
    last_synced_at:
      overrides?.last_synced_at ||
      mission?.last_synced_at ||
      mission?.lastSyncedAt ||
      null,
    last_updated_at:
      overrides?.last_updated_at ||
      mission?.last_updated_at ||
      mission?.updatedAt ||
      new Date().toISOString(),

    ...overrides,
  };
}