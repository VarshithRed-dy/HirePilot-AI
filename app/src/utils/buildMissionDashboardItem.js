const safeArray = (value) => (Array.isArray(value) ? value : []);

const getMissionExternalId = (mission) =>
  mission?.external_mission_id ||
  mission?.externalMissionId ||
  mission?.id ||
  'mission_unknown';

const getCompany = (mission) =>
  mission?.company ||
  mission?.companyName ||
  mission?.job?.company ||
  'Unknown Company';

const getRole = (mission) =>
  mission?.role ||
  mission?.roleTitle ||
  mission?.jobTitle ||
  mission?.job?.title ||
  'Job Mission';

const getEvidenceFitScore = (mission) =>
  Number(
    mission?.evidenceFitScore ??
      mission?.scores?.evidenceFit ??
      mission?.evidenceFit?.score ??
      0
  );

const getInterviewRiskScore = (mission) =>
  Number(
    mission?.interviewRiskScore ??
      mission?.scores?.interviewRisk ??
      mission?.interviewRisk?.score ??
      0
  );

const getRiskLevel = (mission) =>
  mission?.riskLevel ||
  mission?.interviewRisk?.level ||
  mission?.interviewRiskLevel ||
  'Unknown';

const getDecision = (mission) =>
  mission?.decision ||
  mission?.applyDecision ||
  mission?.recommendation ||
  'Review';

const getNextAction = (mission) =>
  mission?.nextAction ||
  mission?.next_action ||
  mission?.interviewRisk?.nextAction ||
  'Review this mission and continue practice.';

const getTopWeakness = (mission) => {
  const weaknessMemory = mission?.weaknessMemory || mission?.weakness_memory;

  if (Array.isArray(weaknessMemory) && weaknessMemory.length > 0) {
    const sorted = [...weaknessMemory].sort(
      (a, b) => Number(b?.count ?? 0) - Number(a?.count ?? 0)
    );

    return sorted[0]?.label || sorted[0]?.tag || sorted[0]?.weakness_tag || 'Practice gap';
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

export function buildMissionDashboardItem(mission, overrides = {}) {
  const requirements = safeArray(mission?.requirements || mission?.jobRequirements);
  const evidenceMatches = safeArray(mission?.evidenceMatches || mission?.evidence_matches);
  const mockAnswers = safeArray(mission?.mockAnswers || mission?.mock_answers);
  const workflowEvents = safeArray(mission?.workflowEvents || mission?.workflow_events);

  const expandedCounts = mission?.expandedCounts || mission?.v2ArtifactCounts || {};

  const evidenceFitScore = getEvidenceFitScore(mission);
  const interviewRiskScore = getInterviewRiskScore(mission);

  return {
    external_mission_id: getMissionExternalId(mission),
    company: getCompany(mission),
    role: getRole(mission),
    mission_status: mission?.status || mission?.missionStatus || 'active',

    evidence_fit_score: evidenceFitScore,
    interview_risk_score: interviewRiskScore,
    risk_level: getRiskLevel(mission),
    decision: getDecision(mission),
    next_action: getNextAction(mission),
    top_weakness: getTopWeakness(mission),

    requirement_count: requirements.length,
    evidence_match_count: evidenceMatches.length,
    mock_answer_count: mockAnswers.length,
    workflow_event_count: workflowEvents.length,

    risk_factor_count: expandedCounts?.risk_factors ?? mission?.riskFactors?.length ?? 0,
    battle_plan_item_count:
      expandedCounts?.battle_plan_items ?? mission?.battlePlanItems?.length ?? 0,
    weakness_count:
      expandedCounts?.weakness_memory ??
      (Array.isArray(mission?.weaknessMemory)
        ? mission.weaknessMemory.length
        : mission?.weaknessMemory
          ? Object.keys(mission.weaknessMemory).length
          : 0),
    practice_plan_item_count:
      expandedCounts?.practice_plan_items ??
      safeArray(mission?.practicePlan || mission?.updatedPracticePlan).length,
    mission_snapshot_count:
      expandedCounts?.mission_snapshots ?? mission?.missionSnapshots?.length ?? 0,

    sync_status: overrides?.sync_status || mission?.sync_status || 'not_synced',
    last_synced_at: overrides?.last_synced_at || mission?.last_synced_at || null,
    last_updated_at:
      overrides?.last_updated_at ||
      mission?.last_updated_at ||
      mission?.updatedAt ||
      new Date().toISOString(),

    ...overrides,
  };
}