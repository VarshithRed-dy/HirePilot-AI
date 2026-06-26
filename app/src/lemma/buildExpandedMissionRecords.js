
const nowIso = () => new Date().toISOString();

const toJson = (value) => {
  try {
    return JSON.stringify(value ?? []);
  } catch {
    return '[]';
  }
};

const safeText = (value, fallback = '') =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

const slugify = (value) =>
  String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);

const stableHash = (value) => {
  const text = JSON.stringify(value ?? '');
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash).toString(36);
};

const getMissionExternalId = (mission) =>
  mission?.external_mission_id ||
  mission?.externalMissionId ||
  mission?.id ||
  `mission_${stableHash(mission?.roleTitle || mission?.title || 'default')}`;

const getProfileExternalId = (mission) =>
  mission?.candidateProfile?.external_profile_id ||
  mission?.candidateProfile?.externalProfileId ||
  mission?.profile?.external_profile_id ||
  'profile_varshith';

const getRequirements = (mission) =>
  mission?.requirements ||
  mission?.jobRequirements ||
  [];

const getEvidenceMatches = (mission) =>
  mission?.evidenceMatches ||
  mission?.evidence_matches ||
  [];

const getWeaknessMemory = (mission) => {
  const memory = mission?.weaknessMemory || mission?.weakness_memory || [];

  if (Array.isArray(memory)) {
    return memory;
  }

  if (memory && typeof memory === 'object') {
    return Object.entries(memory).map(([tag, value]) => ({
      tag,
      label: tag,
      count: typeof value === 'number' ? value : value?.count,
      severity: value?.severity,
      evidence: value?.evidence,
    }));
  }

  return [];
};

const normalizeList = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (value?.items && Array.isArray(value.items)) {
    return value.items;
  }

  if (value?.plan && Array.isArray(value.plan)) {
    return value.plan;
  }

  if (value?.priorities && Array.isArray(value.priorities)) {
    return value.priorities;
  }

  return [];
};

const getPracticePlan = (mission) => {
  const directPlan =
    normalizeList(mission?.practicePlan).length > 0
      ? normalizeList(mission?.practicePlan)
      : normalizeList(mission?.updatedPracticePlan).length > 0
        ? normalizeList(mission?.updatedPracticePlan)
        : normalizeList(mission?.practice_plan).length > 0
          ? normalizeList(mission?.practice_plan)
          : normalizeList(mission?.practicePlanItems).length > 0
            ? normalizeList(mission?.practicePlanItems)
            : [];

  if (directPlan.length > 0) {
    return directPlan;
  }

  const fallbackFromFeedback =
    mission?.feedback?.weakAreaTags ||
    mission?.feedback?.missingPoints ||
    mission?.mockAnswerFeedback?.weakAreaTags ||
    mission?.mockAnswerFeedback?.missingPoints ||
    [];

  if (Array.isArray(fallbackFromFeedback) && fallbackFromFeedback.length > 0) {
    return fallbackFromFeedback.map((item, index) => ({
      weaknessTag:
        typeof item === 'string'
          ? item
          : item?.tag || item?.weaknessTag || `practice_area_${index + 1}`,
      prompt:
        typeof item === 'string'
          ? `Practice explaining: ${item}`
          : item?.prompt || item?.label || `Practice area ${index + 1}`,
      objective:
        typeof item === 'string'
          ? 'Improve interview readiness for this weak area.'
          : item?.objective || item?.description || 'Improve interview readiness.',
      priority: index === 0 ? 'High' : 'Medium',
      status: 'open',
    }));
  }

  return [];
};

const getBattlePlan = (mission) => {
  const candidates = [
    mission?.battlePlan,
    mission?.battle_plan,
    mission?.battlePlanItems,
    mission?.battle_plan_items,
    mission?.nextActions,
    mission?.next_actions,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeList(candidate);

    if (normalized.length > 0) {
      return normalized;
    }
  }

  return [];
};

export function buildRiskFactorRecords(mission) {
    const missionExternalId = getMissionExternalId(mission);
    const requirements = getRequirements(mission);
    const evidenceMatches = getEvidenceMatches(mission);
    const timestamp = nowIso();
  
    const explicitRiskFactors =
      mission?.riskFactors ||
      mission?.risk_factors ||
      mission?.interviewRiskAreas ||
      mission?.riskAreas ||
      mission?.readinessRisks ||
      [];
  
    if (Array.isArray(explicitRiskFactors) && explicitRiskFactors.length > 0) {
      return explicitRiskFactors.map((risk, index) => {
        const requirement = requirements[index] ?? {};
        const requirementId =
          risk?.external_requirement_id ||
          risk?.requirementExternalId ||
          risk?.requirementId ||
          requirement?.id ||
          requirement?.external_requirement_id ||
          `req_${index + 1}`;
  
        const title =
          risk?.title ||
          risk?.riskArea ||
          risk?.area ||
          risk?.requirement ||
          requirement?.requirement ||
          requirement?.title ||
          `Risk factor ${index + 1}`;
  
        const rawSeverity =
          risk?.severity ||
          risk?.risk ||
          risk?.riskLevel ||
          risk?.risk_level ||
          'Medium';
  
        const severityText = String(rawSeverity).toLowerCase();
  
        const severity = severityText.includes('high')
          ? 'High'
          : severityText.includes('medium')
            ? 'Medium'
            : severityText.includes('low')
              ? 'Low'
              : 'Medium';
  
        const riskScore =
          Number(risk?.risk_score ?? risk?.riskScore ?? risk?.score) ||
          (severity === 'High' ? 82 : severity === 'Medium' ? 55 : 25);
  
        return {
          external_risk_factor_id:
            risk?.external_risk_factor_id ||
            `risk_${missionExternalId}_${slugify(requirementId)}_${stableHash(title)}`,
          external_mission_id: missionExternalId,
          external_requirement_id: requirementId,
          risk_type: risk?.risk_type || risk?.riskType || 'interview_readiness',
          title,
          severity,
          risk_score: riskScore,
          reason:
            risk?.reason ||
            risk?.riskReason ||
            risk?.interviewRiskReason ||
            'Interview-readiness risk captured from mission risk analysis.',
          tags_json: toJson(risk?.tags || risk?.riskTags || risk?.weakAreaTags || []),
          source: risk?.source || 'mission_risk_analysis',
          created_by_workflow:
            mission?.status === 'practice_plan_updated'
              ? 'evaluate_mock_answer'
              : 'generate_job_mission',
          assessed_at: timestamp,
        };
      });
    }
  
    const fallbackRequirements =
      requirements.length > 0
        ? requirements
        : [
            {
              id: 'req_backend_api',
              requirement: 'Build backend APIs using Python/FastAPI',
              importance: 'Must-have',
            },
            {
              id: 'req_sql_postgresql',
              requirement: 'Work with SQL databases such as PostgreSQL',
              importance: 'Must-have',
            },
            {
              id: 'req_docker_compose',
              requirement: 'Use Docker or Docker Compose',
              importance: 'Important',
            },
            {
              id: 'req_concurrency',
              requirement: 'Understand concurrency and reliable backend workflows',
              importance: 'Important',
            },
            {
              id: 'req_aws_cloud',
              requirement: 'Exposure to AWS or cloud deployment',
              importance: 'Nice-to-have',
            },
          ];
  
    return fallbackRequirements.map((requirement, index) => {
      const match = evidenceMatches[index] ?? {};
  
      const requirementId =
        requirement?.id ||
        requirement?.external_requirement_id ||
        match?.requirementId ||
        `req_${index + 1}`;
  
      const title =
        requirement?.requirement ||
        requirement?.title ||
        match?.requirementTitle ||
        `Risk factor ${index + 1}`;
  
      const combinedText = `${title} ${match?.candidateEvidence ?? ''} ${match?.reason ?? ''}`.toLowerCase();
      const importance = String(requirement?.importance ?? '').toLowerCase();
      const verdict = String(match?.verdict ?? '').toLowerCase();
  
      const isDocker =
        combinedText.includes('docker') ||
        combinedText.includes('compose') ||
        combinedText.includes('container');
  
      const isMissing =
        verdict.includes('missing') ||
        combinedText.includes('no direct') ||
        combinedText.includes('missing');
  
      const isConcurrency =
        combinedText.includes('concurrency') ||
        combinedText.includes('thread') ||
        combinedText.includes('mutex');
  
      const isCloud =
        combinedText.includes('aws') ||
        combinedText.includes('cloud');
  
      const severity = isDocker
        ? 'High'
        : isMissing
          ? 'Medium'
          : isConcurrency || isCloud || importance.includes('important')
            ? 'Medium'
            : 'Low';
  
      const riskScore =
        severity === 'High'
          ? 82
          : severity === 'Medium'
            ? 55
            : 25;
  
      return {
        external_risk_factor_id:
          `risk_${missionExternalId}_${slugify(requirementId)}_${stableHash(title)}`,
        external_mission_id: missionExternalId,
        external_requirement_id: requirementId,
        risk_type: 'interview_readiness',
        title,
        severity,
        risk_score: riskScore,
        reason:
          isDocker
            ? 'Candidate has strong Docker Compose project evidence but known explanation risk around service discovery, internal networking, and localhost vs service names.'
            : isMissing
              ? 'Candidate has limited direct evidence for this requirement, creating interview-readiness risk.'
              : 'Risk factor generated from requirement importance, evidence strength, and interview-readiness analysis.',
        tags_json: toJson(
          isDocker
            ? ['docker_compose', 'service_discovery', 'container_networking']
            : match?.tags || []
        ),
        source: 'mission_analysis',
        created_by_workflow:
          mission?.status === 'practice_plan_updated'
            ? 'evaluate_mock_answer'
            : 'generate_job_mission',
        assessed_at: timestamp,
      };
    });
  }

  export function buildBattlePlanItemRecords(mission) {
    const missionExternalId = getMissionExternalId(mission);
    const explicitItems = getBattlePlan(mission);
    const requirements = getRequirements(mission);
    const evidenceMatches = getEvidenceMatches(mission);
  
    if (explicitItems.length > 0) {
      return explicitItems.map((item, index) => {
        const title = typeof item === 'string' ? item : item?.title;
        const description = typeof item === 'string' ? item : item?.description;
  
        return {
          external_battle_plan_item_id:
            item?.external_battle_plan_item_id ||
            `battle_${missionExternalId}_${index + 1}_${stableHash(title || description)}`,
          external_mission_id: missionExternalId,
          external_requirement_id:
            item?.external_requirement_id ||
            item?.requirementExternalId ||
            item?.requirementId ||
            '',
          priority: item?.priority || (index === 0 ? 'High' : 'Medium'),
          title: safeText(title, `Battle plan item ${index + 1}`),
          description: safeText(description, title || 'Prepare for this job mission area.'),
          action_type: item?.actionType || item?.action_type || 'practice',
          status: item?.status || 'open',
          due_order: Number(item?.dueOrder ?? item?.due_order ?? index + 1),
          tags_json: toJson(item?.tags || []),
          created_by_workflow: 'generate_job_mission',
        };
      });
    }
  
    const fallbackRequirements =
      requirements.length > 0
        ? requirements
        : [
            {
              id: 'req_backend_api',
              requirement: 'Build backend APIs using Python/FastAPI',
            },
            {
              id: 'req_sql_postgresql',
              requirement: 'Work with SQL databases such as PostgreSQL',
            },
            {
              id: 'req_docker_compose',
              requirement: 'Use Docker or Docker Compose',
            },
            {
              id: 'req_concurrency',
              requirement: 'Understand concurrency and reliable backend workflows',
            },
            {
              id: 'req_aws_cloud',
              requirement: 'Exposure to AWS or cloud deployment',
            },
          ];
  
    return fallbackRequirements.map((requirement, index) => {
      const match = evidenceMatches[index] ?? {};
      const requirementText =
        requirement?.requirement ||
        requirement?.title ||
        `Requirement ${index + 1}`;
  
      const combinedText = `${requirementText} ${match?.candidateEvidence ?? ''}`.toLowerCase();
  
      const isDocker =
        combinedText.includes('docker') ||
        combinedText.includes('compose') ||
        combinedText.includes('container');
  
      const title = isDocker
        ? 'Prepare Docker Compose networking explanation'
        : `Prepare explanation for ${requirementText}`;
  
      const description = isDocker
        ? 'Practice explaining service discovery, internal Docker networking, and localhost vs service names.'
        : `Prepare a clear project-based explanation for: ${requirementText}`;
  
      return {
        external_battle_plan_item_id:
          `battle_${missionExternalId}_${index + 1}_${stableHash(title)}`,
        external_mission_id: missionExternalId,
        external_requirement_id:
          requirement?.id ||
          requirement?.external_requirement_id ||
          match?.requirementId ||
          `req_${index + 1}`,
        priority: isDocker || index === 0 ? 'High' : 'Medium',
        title,
        description,
        action_type: 'practice',
        status: 'open',
        due_order: index + 1,
        tags_json: toJson(isDocker ? ['docker_compose', 'networking'] : []),
        created_by_workflow: 'generate_job_mission',
      };
    });
  }


export function buildWeaknessMemoryRecords(mission) {
  const missionExternalId = getMissionExternalId(mission);
  const profileExternalId = getProfileExternalId(mission);
  const explicitMemory = getWeaknessMemory(mission);
  const timestamp = nowIso();

  const fallbackMemory = [
    {
      weakness_tag: 'docker_compose_networking',
      label: 'Docker Compose networking',
      count: 1,
      severity: 'High',
      evidence: [
        'Missed internal Docker network',
        'Missed service discovery by service name',
        'Did not explain localhost vs service names',
      ],
    },
    {
      weakness_tag: 'project_specific_explanation',
      label: 'Project-specific explanation',
      count: 1,
      severity: 'Medium',
      evidence: [
        'Answer was generic and did not fully connect to Inventory System implementation.',
      ],
    },
    {
      weakness_tag: 'service_discovery',
      label: 'Service discovery',
      count: 1,
      severity: 'Medium',
      evidence: [
        'Did not mention Docker DNS or service-name based communication.',
      ],
    },
  ];

  const memory = explicitMemory.length > 0 ? explicitMemory : fallbackMemory;

  return memory.map((item, index) => {
    const tag =
      item?.weakness_tag ||
      item?.weaknessTag ||
      item?.tag ||
      item?.label ||
      `weakness_${index + 1}`;

    const count = Number(item?.count ?? 1);

    return {
      external_weakness_id:
        item?.external_weakness_id ||
        `weakness_${profileExternalId}_${slugify(tag)}`,
      external_profile_id: profileExternalId,
      external_mission_id: missionExternalId,
      weakness_tag: slugify(tag),
      label: item?.label || tag,
      count,
      severity: item?.severity || (count >= 2 ? 'High' : 'Medium'),
      first_seen_at: item?.firstSeenAt || item?.first_seen_at || timestamp,
      last_seen_at: item?.lastSeenAt || item?.last_seen_at || timestamp,
      evidence_json: toJson(item?.evidence || item?.missingPoints || []),
      source: 'mock_answer_evaluation',
    };
  });
}

export function buildPracticePlanItemRecords(mission) {
  const missionExternalId = getMissionExternalId(mission);
  const items = getPracticePlan(mission);

  return items.map((item, index) => {
    const isStringItem = typeof item === 'string';

    const prompt = isStringItem
      ? item
      : item?.prompt || item?.title || item?.question || `Practice item ${index + 1}`;

    const objective = isStringItem
      ? 'Improve interview readiness for this weak area.'
      : item?.objective ||
        item?.description ||
        item?.goal ||
        'Improve interview readiness for this requirement.';

    const weaknessTag = isStringItem
      ? prompt
      : item?.weakness_tag ||
        item?.weaknessTag ||
        item?.tag ||
        item?.label ||
        `practice_area_${index + 1}`;

    return {
      external_practice_item_id:
        item?.external_practice_item_id ||
        `practice_${missionExternalId}_${slugify(weaknessTag)}_${index + 1}_${stableHash(prompt)}`,

      external_mission_id: missionExternalId,
      external_requirement_id:
        item?.external_requirement_id ||
        item?.requirementExternalId ||
        item?.requirementId ||
        '',
      external_weakness_id:
        item?.external_weakness_id ||
        `weakness_${getProfileExternalId(mission)}_${slugify(weaknessTag)}`,
      weakness_tag: slugify(weaknessTag),
      prompt: safeText(prompt, `Practice item ${index + 1}`),
      objective: safeText(objective, 'Improve interview readiness for this requirement.'),
      expected_points_json: toJson(item?.expectedPoints || item?.checklist || []),
      priority: item?.priority || (index === 0 ? 'High' : 'Medium'),
      status: item?.status || 'open',
      attempt_count: Number(item?.attemptCount ?? item?.attempt_count ?? 0),
      created_by_workflow: 'evaluate_mock_answer',
    };
  });
}


export function buildMissionSnapshotRecords(mission) {
    const missionExternalId = getMissionExternalId(mission);
    const timestamp = nowIso();
  
    const evidenceFitScore =
      mission?.evidenceFitScore ??
      mission?.scores?.evidenceFit ??
      mission?.evidenceFit?.score ??
      0;
  
    const interviewRiskScore =
      mission?.interviewRiskScore ??
      mission?.riskScore ??
      mission?.scores?.interviewRisk ??
      mission?.interviewRisk?.score ??
      0;
  
    const riskCount = buildRiskFactorRecords(mission).length;
    const battlePlanCount = buildBattlePlanItemRecords(mission).length;
    const weaknessCount = buildWeaknessMemoryRecords(mission).length;
    const practicePlanCount = buildPracticePlanItemRecords(mission).length;
  
    return [
      {
        external_snapshot_id:
          `snapshot_v2_2_${missionExternalId}_${slugify(mission?.status || 'current')}`,
        external_mission_id: missionExternalId,
        snapshot_type:
          mission?.status === 'practice_plan_updated'
            ? 'after_mock_answer'
            : 'current_state',
        mission_status: mission?.status || 'active',
        evidence_fit_score: Number(evidenceFitScore),
        interview_risk_score: Number(interviewRiskScore),
        top_risk_summary:
          `Snapshot captured with ${riskCount} risk factors, ${battlePlanCount} battle plan items, ${weaknessCount} weakness memory items, and ${practicePlanCount} practice plan items.`,
        created_by_workflow:
          mission?.status === 'practice_plan_updated'
            ? 'evaluate_mock_answer'
            : 'generate_job_mission',
        snapshot_at: timestamp,
      },
    ];
  }



export function buildExpandedMissionRecords(mission) {
  return {
    risk_factors: buildRiskFactorRecords(mission),
    battle_plan_items: buildBattlePlanItemRecords(mission),
    weakness_memory: buildWeaknessMemoryRecords(mission),
    practice_plan_items: buildPracticePlanItemRecords(mission),
    mission_snapshots: buildMissionSnapshotRecords(mission),
  };
}
