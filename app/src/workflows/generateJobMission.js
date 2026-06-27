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

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}

function stableHash(value) {
  const text = JSON.stringify(value || '');
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash).toString(36);
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function createWorkflowEvent({
  step,
  summary,
  artifactTable = null,
  artifactRecordId = null,
}) {
  return {
    id: createId('event'),
    external_event_id: createId('event_external'),
    workflowName: 'generate_job_mission',
    workflow_name: 'generate_job_mission',
    step,
    status: 'completed',
    summary,
    artifactTable,
    artifact_table: artifactTable,
    artifactRecordId,
    artifact_record_id: artifactRecordId,
    createdAt: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };
}

function normalizeRequirement(requirement, index, source) {
  const title = requirement?.title || requirement?.name || `Requirement ${index + 1}`;
  const baseId =
    requirement?.id ||
    requirement?.requirementId ||
    requirement?.external_requirement_id ||
    `req_${slugify(title)}_${index + 1}`;

  const externalRequirementId =
    requirement?.external_requirement_id ||
    requirement?.externalRequirementId ||
    `${slugify(baseId)}_${stableHash({
      title,
      index,
      source,
    })}`;

    return {
      ...requirement,
    
      id: baseId,
      requirementId: baseId,
      requirement_id: baseId,
    
      external_requirement_id: externalRequirementId,
      externalRequirementId: externalRequirementId,
    
      // Old table/component compatibility
      requirement: title,
    
      title,
      description:
        requirement?.description ||
        requirement?.summary ||
        `${title} is relevant for this job mission.`,
    
      sourceText:
        requirement?.sourceText ||
        requirement?.source_text ||
        requirement?.description ||
        '',
      source_text:
        requirement?.sourceText ||
        requirement?.source_text ||
        requirement?.description ||
        '',
    
      importance: requirement?.importance || 'Important',
      category: requirement?.category || 'General',
    
      keywords: safeArray(requirement?.keywords),
      keywords_json: JSON.stringify(safeArray(requirement?.keywords)),
    
      interviewProbe:
        requirement?.interviewProbe ||
        requirement?.interview_probe ||
        `Explain your experience with ${title} using a real project example.`,
    
      interview_probe:
        requirement?.interview_probe ||
        requirement?.interviewProbe ||
        `Explain your experience with ${title} using a real project example.`,
    
      source: requirement?.source || source,
      extractionConfidence:
        requirement?.extractionConfidence ??
        requirement?.extraction_confidence ??
        null,
    
      dueOrder: requirement?.dueOrder || requirement?.due_order || index + 1,
      due_order: requirement?.dueOrder || requirement?.due_order || index + 1,
    };
}

function resolveRequirements({ extractedRequirements, source }) {
  const hasExtractedRequirements =
    Array.isArray(extractedRequirements) && extractedRequirements.length > 0;

  const baseRequirements = hasExtractedRequirements
    ? extractedRequirements
    : seededRequirements;

  return baseRequirements.map((requirement, index) =>
    normalizeRequirement(
      requirement,
      index,
      hasExtractedRequirements ? source : 'seeded_demo'
    )
  );
}

function requirementSearchText(requirement) {
  return [
    requirement?.title,
    requirement?.description,
    requirement?.category,
    ...(Array.isArray(requirement?.keywords) ? requirement.keywords : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function buildEvidenceMatchForRequirement(requirement, index) {
  const text = requirementSearchText(requirement);
  const requirementId = requirement.id || requirement.requirementId;
  const externalRequirementId = requirement.external_requirement_id || requirementId;

  const base = {
    id: `match_${requirementId}`,
    external_evidence_id: `evidence_${externalRequirementId}`,
    evidenceId: `evidence_${externalRequirementId}`,
  
    requirementId,
    requirement_id: requirementId,
    external_requirement_id: externalRequirementId,
  
    // Old/new UI compatibility
    requirement: requirement.requirement || requirement.title || '',
    jobRequirement: requirement.requirement || requirement.title || '',
    job_requirement: requirement.requirement || requirement.title || '',
    requirementTitle: requirement.title || requirement.requirement || '',
    requirement_title: requirement.title || requirement.requirement || '',
  };

  if (
    text.includes('fastapi') ||
    text.includes('python') ||
    text.includes('backend') ||
    text.includes('api')
  ) {
    return {
      ...base,
      verdict: 'Strong',
      candidateEvidence: 'Inventory and Finance API projects',
      candidate_evidence: 'Inventory and Finance API projects',
      evidenceTitle: 'Inventory and Finance API projects',
      evidence_title: 'Inventory and Finance API projects',
      evidenceSummary:
        'Candidate has backend API project evidence that can be used to support this requirement.',
      evidence_summary:
        'Candidate has backend API project evidence that can be used to support this requirement.',
      confidence: 0.85,
      tags: ['backend', 'api'],
    };
  }

  if (
    text.includes('sql') ||
    text.includes('postgres') ||
    text.includes('postgresql') ||
    text.includes('database')
  ) {
    return {
      ...base,
      verdict: 'Strong',
      candidateEvidence: 'PostgreSQL / SQLAlchemy project work',
      candidate_evidence: 'PostgreSQL / SQLAlchemy project work',
      evidenceTitle: 'PostgreSQL / SQLAlchemy project work',
      evidence_title: 'PostgreSQL / SQLAlchemy project work',
      evidenceSummary:
        'Candidate has database-backed project experience with SQL and persistence layers.',
      evidence_summary:
        'Candidate has database-backed project experience with SQL and persistence layers.',
      confidence: 0.82,
      tags: ['database', 'sql'],
    };
  }

  if (
    text.includes('docker') ||
    text.includes('compose') ||
    text.includes('container')
  ) {
    return {
      ...base,
      verdict: 'Strong',
      candidateEvidence: 'Inventory System Docker Compose deployment',
      candidate_evidence: 'Inventory System Docker Compose deployment',
      evidenceTitle: 'Inventory System Docker Compose deployment',
      evidence_title: 'Inventory System Docker Compose deployment',
      evidenceSummary:
        'Candidate used Docker Compose to run backend, frontend, database, and supporting services.',
      evidence_summary:
        'Candidate used Docker Compose to run backend, frontend, database, and supporting services.',
      confidence: 0.86,
      tags: ['docker_compose', 'networking', 'deployment'],
      riskLevel: 'High',
      risk_score: 82,
      riskScore: 82,
      riskReason:
        'Evidence is strong, but interview explanation risk is high around service discovery, internal networking, and localhost vs service names.',
      interviewRiskReason:
        'Evidence is strong, but interview explanation risk is high around service discovery, internal networking, and localhost vs service names.',
    };
  }

  if (
    text.includes('concurrency') ||
    text.includes('parallel') ||
    text.includes('async') ||
    text.includes('thread') ||
    text.includes('reliable')
  ) {
    return {
      ...base,
      verdict: 'Strong',
      candidateEvidence: 'C++ key-value store and backend reliability work',
      candidate_evidence: 'C++ key-value store and backend reliability work',
      evidenceTitle: 'Concurrency and reliability project work',
      evidence_title: 'Concurrency and reliability project work',
      evidenceSummary:
        'Candidate has project evidence involving concurrent behavior and reliable state handling.',
      evidence_summary:
        'Candidate has project evidence involving concurrent behavior and reliable state handling.',
      confidence: 0.8,
      tags: ['concurrency', 'reliability'],
      riskLevel: 'Medium',
      riskScore: 62,
      risk_score: 62,
      riskReason:
        'Candidate should prepare clear explanations around race conditions, thread safety, and consistency.',
      interviewRiskReason:
        'Candidate should prepare clear explanations around race conditions, thread safety, and consistency.',
    };
  }

  if (
    text.includes('aws') ||
    text.includes('cloud') ||
    text.includes('ec2') ||
    text.includes('lambda') ||
    text.includes('ecs') ||
    text.includes('eks')
  ) {
    return {
      ...base,
      verdict: 'Missing',
      candidateEvidence: 'No strong cloud deployment evidence yet',
      candidate_evidence: 'No strong cloud deployment evidence yet',
      evidenceTitle: 'Cloud deployment evidence gap',
      evidence_title: 'Cloud deployment evidence gap',
      evidenceSummary:
        'Candidate should prepare a cloud deployment explanation or build evidence for this area.',
      evidence_summary:
        'Candidate should prepare a cloud deployment explanation or build evidence for this area.',
      confidence: 0.65,
      tags: ['cloud', 'aws'],
    };
  }

  if (
    text.includes('test') ||
    text.includes('testing') ||
    text.includes('ci/cd') ||
    text.includes('cicd') ||
    text.includes('pipeline')
  ) {
    return {
      ...base,
      verdict: 'Partial',
      candidateEvidence: 'Project testing and delivery workflow',
      candidate_evidence: 'Project testing and delivery workflow',
      evidenceTitle: 'Testing and delivery workflow evidence',
      evidence_title: 'Testing and delivery workflow evidence',
      evidenceSummary:
        'Candidate has some project-level testing or workflow evidence, but should prepare a stronger explanation.',
      evidence_summary:
        'Candidate has some project-level testing or workflow evidence, but should prepare a stronger explanation.',
      confidence: 0.7,
      tags: ['testing', 'delivery'],
    };
  }

  return {
    ...base,
    verdict: 'Partial',
    candidateEvidence: 'Candidate project evidence pending review',
    candidate_evidence: 'Candidate project evidence pending review',
    evidenceTitle: 'Candidate project evidence pending review',
    evidence_title: 'Candidate project evidence pending review',
    evidenceSummary:
      'This requirement was extracted from the job description and needs stronger candidate evidence mapping in V2.5.',
    evidence_summary:
      'This requirement was extracted from the job description and needs stronger candidate evidence mapping in V2.5.',
    confidence: 0.55,
    tags: ['pending_evidence_review'],
  };
}

function resolveEvidenceMatches({ requirements, extractedRequirements }) {
  const hasExtractedRequirements =
    Array.isArray(extractedRequirements) && extractedRequirements.length > 0;

  if (!hasExtractedRequirements) {
    return seededEvidenceMatches;
  }

  return requirements.map((requirement, index) =>
    buildEvidenceMatchForRequirement(requirement, index)
  );
}

function buildRiskFactors({ evidenceMatches, weaknessMemory }) {
  const weaknessTags = new Set(
    safeArray(weaknessMemory)
      .filter((item) => Number(item.count || 0) > 0)
      .map((item) => item.tag || item.weakness_tag)
      .filter(Boolean)
  );

  return safeArray(evidenceMatches).map((match) => {
    const tags = safeArray(match.tags);
    const hasWeakness = tags.some((tag) => weaknessTags.has(tag));
    const searchText = [
      match.requirementId,
      match.requirementTitle,
      match.requirement_title,
      match.evidenceTitle,
      match.evidence_title,
      match.evidenceSummary,
      match.evidence_summary,
      ...tags,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const requirementId =
      match.requirementId ||
      match.requirement_id ||
      match.external_requirement_id ||
      'requirement_unknown';

    const externalRiskFactorId = `risk_${slugify(requirementId)}_${stableHash({
      searchText,
      verdict: match.verdict,
    })}`;

    if (searchText.includes('docker') || searchText.includes('compose')) {
      return {
        id: externalRiskFactorId,
        external_risk_factor_id: externalRiskFactorId,
        external_requirement_id: match.external_requirement_id || requirementId,
        area: 'Docker Compose',
        title: 'Docker Compose explanation risk',
        jobNeed: 'Required for local development and deployment',
        candidateEvidence: match.candidateEvidence || match.evidenceSummary,
        weaknessMemory: hasWeakness ? 'Known weak area' : 'No weakness yet',
        riskLevel: hasWeakness ? 'High' : match.riskLevel || 'High',
        riskScore: Number(match.riskScore ?? match.risk_score ?? 82),
        reason:
          match.riskReason ||
          match.interviewRiskReason ||
          'Candidate used Docker Compose, but may fail if asked to explain service discovery, internal networking, or localhost vs service names.',
        tags,
      };
    }

    if (searchText.includes('concurrency') || searchText.includes('reliability')) {
      return {
        id: externalRiskFactorId,
        external_risk_factor_id: externalRiskFactorId,
        external_requirement_id: match.external_requirement_id || requirementId,
        area: 'Concurrency',
        title: 'Concurrency explanation risk',
        jobNeed: 'Important for reliable backend workflows',
        candidateEvidence: match.candidateEvidence || match.evidenceSummary,
        weaknessMemory: hasWeakness ? 'Known weak area' : 'No weakness yet',
        riskLevel: hasWeakness ? 'High' : 'Medium',
        riskScore: Number(match.riskScore ?? match.risk_score ?? 62),
        reason:
          match.riskReason ||
          match.interviewRiskReason ||
          'Candidate has concurrency project evidence, but should be ready to explain race conditions and thread safety clearly.',
        tags,
      };
    }

    if (
      searchText.includes('sql') ||
      searchText.includes('postgres') ||
      searchText.includes('database')
    ) {
      return {
        id: externalRiskFactorId,
        external_risk_factor_id: externalRiskFactorId,
        external_requirement_id: match.external_requirement_id || requirementId,
        area: 'SQL / PostgreSQL',
        title: 'Database explanation risk',
        jobNeed: 'Required database skill',
        candidateEvidence: match.candidateEvidence || match.evidenceSummary,
        weaknessMemory: hasWeakness ? 'Known weak area' : 'No weakness yet',
        riskLevel: hasWeakness ? 'Medium-High' : 'Low',
        riskScore: Number(match.riskScore ?? match.risk_score ?? 35),
        reason:
          match.riskReason ||
          match.interviewRiskReason ||
          'Candidate has database evidence. Main preparation need is explaining transactions and rollback with project specifics.',
        tags,
      };
    }

    if (searchText.includes('aws') || searchText.includes('cloud')) {
      return {
        id: externalRiskFactorId,
        external_risk_factor_id: externalRiskFactorId,
        external_requirement_id: match.external_requirement_id || requirementId,
        area: 'AWS / Cloud',
        title: 'Cloud evidence gap',
        jobNeed: 'Cloud exposure or deployment understanding',
        candidateEvidence: match.candidateEvidence || match.evidenceSummary,
        weaknessMemory: 'No weakness memory',
        riskLevel: 'Medium',
        riskScore: Number(match.riskScore ?? match.risk_score ?? 50),
        reason:
          match.riskReason ||
          match.interviewRiskReason ||
          'Cloud evidence is missing or limited, so the candidate should prepare a clear deployment explanation.',
        tags,
      };
    }

    return {
      id: externalRiskFactorId,
      external_risk_factor_id: externalRiskFactorId,
      external_requirement_id: match.external_requirement_id || requirementId,
      area: match.requirementTitle || match.requirement_title || 'Backend API',
      title: `${match.requirementTitle || match.requirement_title || 'Requirement'} readiness risk`,
      jobNeed: 'Job requirement extracted from the role',
      candidateEvidence: match.candidateEvidence || match.evidenceSummary,
      weaknessMemory: hasWeakness ? 'Known weak area' : 'No weakness yet',
      riskLevel: hasWeakness ? 'Medium-High' : 'Low',
      riskScore: Number(match.riskScore ?? match.risk_score ?? 30),
      reason:
        match.riskReason ||
        match.interviewRiskReason ||
        'Candidate should prepare a clear project-specific explanation for this requirement.',
      tags,
    };
  });
}

function buildBattlePlan({ requirements, evidenceMatches }) {
  const dockerRequirement = requirements.find((requirement) =>
    requirementSearchText(requirement).includes('docker')
  );

  const cloudRequirement = requirements.find((requirement) =>
    requirementSearchText(requirement).includes('cloud') ||
    requirementSearchText(requirement).includes('aws')
  );

  const databaseRequirement = requirements.find((requirement) =>
    requirementSearchText(requirement).includes('database') ||
    requirementSearchText(requirement).includes('sql') ||
    requirementSearchText(requirement).includes('postgres')
  );

  const highRiskMatch = safeArray(evidenceMatches).find((match) =>
    ['High', 'Medium-High'].includes(match.riskLevel)
  );

  const plan = [];

  if (dockerRequirement) {
    plan.push('Explain Docker Compose networking using the project deployment example.');
    plan.push('Explain why backend containers should use service names instead of localhost.');
  }

  if (databaseRequirement) {
    plan.push('Walk through database transactions, rollback, and data consistency using a project example.');
  }

  if (highRiskMatch && !dockerRequirement) {
    plan.push(`Prepare a project-specific explanation for ${highRiskMatch.requirementTitle || 'the highest-risk requirement'}.`);
  }

  if (cloudRequirement) {
    plan.push('Prepare a simple cloud deployment explanation, including services, environment variables, and release flow.');
  }

  plan.push('Prepare a 60-second “why this company and role” answer.');

  return [...new Set(plan)].slice(0, 5);
}

function buildHistoryPayload({ missionState, mission, timestamp }) {
  return {
    ...missionState,

    // Root-level dashboard fields for V2.3/V2.4 mission history.
    id: mission.external_mission_id || mission.id,
    external_mission_id: mission.external_mission_id || mission.id,
    external_profile_id: mission.external_profile_id,

    roleTitle: mission.roleTitle,
    role: mission.roleTitle,
    company: mission.companyName,
    companyName: mission.companyName,

    status: mission.status,
    decision: mission.decision,

    evidenceFitScore: mission.evidenceFitScore,
    interviewRiskScore: mission.riskScore,
    riskScore: mission.riskScore,
    riskLevel: mission.riskLevel,
    nextAction: mission.nextAction,

    jobDescription: mission.jobDescription,
    job_description: mission.jobDescription,
    requirementSource: mission.requirementSource,
    requirement_source: mission.requirementSource,
    extractionMode: mission.extractionMode,
    extraction_mode: mission.extractionMode,
    extractionReason: mission.extractionReason,
    extraction_reason: mission.extractionReason,

    sync_status: 'not_synced',
    last_updated_at: timestamp,
    updatedAt: timestamp,
    lastSyncedAt: null,
    lastSyncSummary: null,
  };
}

export function generateJobMission({
  candidateProfile,
  job,
  jobDescription = '',
  extractedRequirements = null,
  extractionResult = null,
  source = 'seeded_demo',
} = {}) {
  const missionId = createId('mission');
  const timestamp = new Date().toISOString();

  const safeCandidateProfile = candidateProfile || {
    id: 'profile_varshith',
    name: 'Varshith',
  };

  const safeJob = job || {
    companyName: 'Acme AI',
    roleTitle: 'Backend Developer',
    companyContext: 'Sample backend role for HirePilot AI demo.',
    jobDescription: jobDescription || '',
  };

  const resolvedJobDescription =
    jobDescription || safeJob.jobDescription || safeJob.description || '';

  const hasLiveRequirements =
    Array.isArray(extractedRequirements) && extractedRequirements.length > 0;

  const requirementSource = hasLiveRequirements ? source : 'seeded_demo';

  const requirements = resolveRequirements({
    extractedRequirements,
    source: requirementSource,
  });

  const evidenceMatches = resolveEvidenceMatches({
    requirements,
    extractedRequirements,
  });

  const weaknessMemory = initialWeaknessMemory;
  const practicePlan = initialPracticePlan;

  const evidenceFitScore = calculateEvidenceFit(requirements, evidenceMatches);
  const riskScore = calculateRisk(evidenceMatches, weaknessMemory);

  const mission = {
    id: missionId,
    external_mission_id: missionId,

    candidateProfileId: safeCandidateProfile.id,
    candidate_profile_id: safeCandidateProfile.id,
    external_profile_id: safeCandidateProfile.id,

    companyName: safeJob.companyName,
    company: safeJob.companyName,
    roleTitle: safeJob.roleTitle,
    role: safeJob.roleTitle,
    companyContext: safeJob.companyContext,

    jobDescription: resolvedJobDescription,
    job_description: resolvedJobDescription,

    requirementSource,
    requirement_source: requirementSource,
    extractionMode: extractionResult?.mode || (hasLiveRequirements ? 'deterministic_extraction' : 'seeded_demo'),
    extraction_mode: extractionResult?.mode || (hasLiveRequirements ? 'deterministic_extraction' : 'seeded_demo'),
    extractionReason: extractionResult?.reason || '',
    extraction_reason: extractionResult?.reason || '',

    status: 'battle_plan_ready',
    evidenceFitScore,
    riskScore,
    interviewRiskScore: riskScore,
    decision: getDecisionFromEvidenceFit(evidenceFitScore),
    riskLevel: getRiskLevel(riskScore),
    nextAction: getNextAction({ evidenceFitScore, riskScore }),

    createdAt: timestamp,
    created_at: timestamp,
    updatedAt: timestamp,
    updated_at: timestamp,
  };

  const riskFactors = buildRiskFactors({
    evidenceMatches,
    weaknessMemory,
  });

  const battlePlan = buildBattlePlan({
    requirements,
    evidenceMatches,
  });

  const workflowEvents = [
    createWorkflowEvent({
      step: 'mission_created',
      summary: `Created Job Mission for ${mission.companyName} ${mission.roleTitle}.`,
      artifactTable: 'job_missions',
      artifactRecordId: missionId,
    }),
    createWorkflowEvent({
      step: 'candidate_profile_loaded',
      summary: `Loaded candidate profile for ${safeCandidateProfile.name}.`,
      artifactTable: 'candidate_profiles',
      artifactRecordId: safeCandidateProfile.id,
    }),
    createWorkflowEvent({
      step: hasLiveRequirements ? 'requirements_extracted_from_jd' : 'requirements_loaded_from_seed',
      summary: hasLiveRequirements
        ? `Extracted ${requirements.length} requirements from the pasted job description.`
        : 'Loaded seeded demo requirements.',
      artifactTable: 'job_requirements',
      artifactRecordId: missionId,
    }),
    createWorkflowEvent({
      step: 'evidence_matched',
      summary: hasLiveRequirements
        ? 'Mapped extracted requirements to candidate evidence using V2.4 keyword-based placeholder matching.'
        : 'Matched candidate projects and skills to seeded job requirements.',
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
    candidateProfile: safeCandidateProfile,
    job: safeJob,

    jobDescription: resolvedJobDescription,
    job_description: resolvedJobDescription,
    requirementSource,
    requirement_source: requirementSource,
    extractionResult,
    extraction_result: extractionResult,
    extractionMode: mission.extractionMode,
    extraction_mode: mission.extractionMode,

    requirements,
    jobRequirements: requirements,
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