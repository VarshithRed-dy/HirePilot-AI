import { buildExpandedMissionRecords } from '../lemma/buildExpandedMissionRecords';

function numberOrZero(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function safeBuildExpandedMissionRecords(missionState) {
  try {
    return buildExpandedMissionRecords(missionState);
  } catch {
    return {
      risk_factors: [],
      battle_plan_items: [],
      weakness_memory: [],
      practice_plan_items: [],
      mission_snapshots: [],
    };
  }
}

function getMissionObject(missionState) {
  return missionState?.mission ?? missionState ?? {};
}

function getMissionId(missionState) {
  const mission = getMissionObject(missionState);

  return (
    mission?.external_mission_id ||
    mission?.externalMissionId ||
    mission?.id ||
    missionState?.external_mission_id ||
    missionState?.externalMissionId ||
    missionState?.id ||
    'mission_unknown'
  );
}

function getRoleTitle(missionState) {
  const mission = getMissionObject(missionState);

  return (
    mission?.roleTitle ||
    mission?.role ||
    missionState?.roleTitle ||
    missionState?.role ||
    'Untitled Role'
  );
}

function getCompany(missionState) {
  const mission = getMissionObject(missionState);

  return (
    mission?.companyName ||
    mission?.company ||
    missionState?.companyName ||
    missionState?.company ||
    'Unknown Company'
  );
}

function getEvidenceFitScore(missionState) {
  const mission = getMissionObject(missionState);

  return numberOrZero(
    mission?.evidenceFitScore ??
      mission?.evidence_fit_score ??
      missionState?.evidenceFitScore ??
      missionState?.evidence_fit_score ??
      missionState?.scores?.evidenceFit ??
      missionState?.evidenceFit?.score
  );
}

function getInterviewRiskScore(missionState) {
  const mission = getMissionObject(missionState);

  return numberOrZero(
    mission?.riskScore ??
      mission?.interviewRiskScore ??
      mission?.interview_risk_score ??
      missionState?.riskScore ??
      missionState?.interviewRiskScore ??
      missionState?.interview_risk_score ??
      missionState?.scores?.interviewRisk ??
      missionState?.interviewRisk?.score
  );
}

function getRiskLevel(score, missionState) {
  const mission = getMissionObject(missionState);

  if (mission?.riskLevel || missionState?.riskLevel) {
    return mission?.riskLevel || missionState?.riskLevel;
  }

  if (score >= 70) return 'High';
  if (score >= 45) return 'Medium-High';
  if (score >= 25) return 'Medium';

  return 'Low';
}

function getDecision(missionState, evidenceFitScore, interviewRiskScore) {
  const mission = getMissionObject(missionState);

  if (mission?.decision || missionState?.decision) {
    return mission?.decision || missionState?.decision;
  }

  if (evidenceFitScore >= 80 && interviewRiskScore <= 35) {
    return 'Ready to Apply';
  }

  if (evidenceFitScore >= 80 && interviewRiskScore > 35) {
    return 'Practice Before Applying';
  }

  if (evidenceFitScore >= 60) {
    return 'Improve Evidence and Practice';
  }

  return 'Not Ready Yet';
}

function normalizeWeaknessMemory(missionState, expandedRecords) {
  const expandedWeakness = expandedRecords?.weakness_memory;

  if (Array.isArray(expandedWeakness) && expandedWeakness.length > 0) {
    return expandedWeakness.map((item) => ({
      tag: item.weakness_tag || item.tag || item.label,
      label: item.label || item.weakness_tag || item.tag,
      count: Number(item.count || 0),
      severity: item.severity,
    }));
  }

  const memory =
    missionState?.weaknessMemory ||
    missionState?.weakness_memory ||
    missionState?.mission?.weaknessMemory ||
    missionState?.mission?.weakness_memory;

  if (Array.isArray(memory)) {
    return memory.map((item) => ({
      tag: item.weakness_tag || item.tag || item.label,
      label: item.label || item.weakness_tag || item.tag,
      count: Number(item.count || 0),
      severity: item.severity,
    }));
  }

  if (memory && typeof memory === 'object') {
    return Object.entries(memory).map(([tag, value]) => ({
      tag,
      label: value?.label || tag,
      count: typeof value === 'number' ? value : Number(value?.count || 0),
      severity: value?.severity,
    }));
  }

  return [];
}

function getTopWeakness(missionState, expandedRecords) {
  const weaknessMemory = normalizeWeaknessMemory(missionState, expandedRecords);

  if (weaknessMemory.length === 0) {
    return 'No weakness captured yet';
  }

  const sorted = [...weaknessMemory].sort(
    (a, b) => Number(b.count || 0) - Number(a.count || 0)
  );

  return sorted[0]?.label || sorted[0]?.tag || 'No weakness captured yet';
}

function getNextAction(missionState, decision) {
  const mission = getMissionObject(missionState);

  return (
    mission?.nextAction ||
    mission?.next_action ||
    missionState?.nextAction ||
    missionState?.next_action ||
    missionState?.recommendedNextAction ||
    missionState?.interviewRisk?.nextAction ||
    (decision === 'Ready to Apply'
      ? 'Apply with confidence.'
      : 'Practice high-risk explanation areas before applying.')
  );
}

function getSyncStatus(missionState) {
  return (
    missionState?.sync_status ||
    missionState?.mission?.sync_status ||
    (missionState?.lastSyncedAt || missionState?.last_synced_at
      ? 'synced'
      : 'not_synced')
  );
}

export function buildMissionSummary(missionState) {
  const mission = getMissionObject(missionState);
  const expandedRecords = safeBuildExpandedMissionRecords(missionState);

  const missionId = getMissionId(missionState);
  const evidenceFitScore = getEvidenceFitScore(missionState);
  const interviewRiskScore = getInterviewRiskScore(missionState);
  const riskLevel = getRiskLevel(interviewRiskScore, missionState);
  const decision = getDecision(
    missionState,
    evidenceFitScore,
    interviewRiskScore
  );

  return {
    missionId,
    id: missionId,
    external_mission_id: missionId,

    roleTitle: getRoleTitle(missionState),
    role: getRoleTitle(missionState),
    company: getCompany(missionState),
    companyName: getCompany(missionState),

    status:
      missionState?.status ||
      mission?.status ||
      missionState?.mission_status ||
      'active',

    decision,
    evidenceFitScore,
    interviewRiskScore,
    riskScore: interviewRiskScore,
    riskLevel,

    topWeakness: getTopWeakness(missionState, expandedRecords),
    nextAction: getNextAction(missionState, decision),

    requirementCount:
      missionState?.requirements?.length ||
      missionState?.jobRequirements?.length ||
      0,

    evidenceMatchCount:
      missionState?.evidenceMatches?.length ||
      missionState?.evidence_matches?.length ||
      0,

    riskFactorCount:
      missionState?.riskFactors?.length ||
      missionState?.risk_factors?.length ||
      expandedRecords?.risk_factors?.length ||
      0,

    battlePlanCount:
      missionState?.battlePlan?.length ||
      missionState?.battle_plan?.length ||
      expandedRecords?.battle_plan_items?.length ||
      0,

    weaknessCount:
      missionState?.weaknessMemory?.length ||
      missionState?.weakness_memory?.length ||
      expandedRecords?.weakness_memory?.length ||
      0,

    practiceItemCount:
      missionState?.practicePlan?.length ||
      missionState?.practice_plan?.length ||
      expandedRecords?.practice_plan_items?.length ||
      0,

    mockAnswerCount:
      missionState?.mockAnswers?.length ||
      missionState?.mock_answers?.length ||
      0,

    sync_status: getSyncStatus(missionState),
    lastSyncedAt:
      missionState?.lastSyncedAt ||
      missionState?.last_synced_at ||
      mission?.lastSyncedAt ||
      mission?.last_synced_at ||
      null,

    last_synced_at:
      missionState?.last_synced_at ||
      missionState?.lastSyncedAt ||
      mission?.last_synced_at ||
      mission?.lastSyncedAt ||
      null,

    lastSyncSummary:
      missionState?.lastSyncSummary ||
      missionState?.last_sync_summary ||
      null,

    last_sync_summary:
      missionState?.last_sync_summary ||
      missionState?.lastSyncSummary ||
      null,

    updatedAt:
      missionState?.updatedAt ||
      missionState?.last_updated_at ||
      mission?.updatedAt ||
      mission?.last_updated_at ||
      new Date().toISOString(),

    last_updated_at:
      missionState?.last_updated_at ||
      missionState?.updatedAt ||
      mission?.last_updated_at ||
      mission?.updatedAt ||
      new Date().toISOString(),

    requirementSource:
      mission?.requirementSource ||
      mission?.requirement_source ||
      mission?.extractionMode ||
      'seeded_demo',

    extractionMode: 
      mission?.extractionMode || 
      mission?.extraction_mode || 
      null,
  };
}