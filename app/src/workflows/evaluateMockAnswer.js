import {
  calculateRisk,
  getNextAction,
  getRiskLevel,
} from '../core/scoring';

import { saveMissionToHistory } from '../storage/missionHistoryStore';

import { features } from '../config/features';
import {
  createWorkflowEvent,
  replaceMockAnswerWorkflowEvents,
} from './workflowEventUtils';
import {
  createAttemptId,
  getNextAttemptNumber,
  buildLatestMockAnswerRecord,
} from './mockAnswerAttemptUtils';
import { runHirePilotEvaluationFunction } from '../lemma/runHirePilotEvaluationFunction';
import { runHirePilotMissionWorkflow } from '../lemma/runHirePilotMissionWorkflow';


function firstArray(...values) {
  return values.find((value) => Array.isArray(value)) ?? [];
}

function toScoreOutOfTen(score) {
  const numericScore = Number(score);

  if (Number.isNaN(numericScore)) {
    return null;
  }

  return Math.max(1, Math.min(10, Math.round(numericScore / 10)));
}

function buildDockerImprovedAnswer() {
  return [
    'In Docker Compose, each service runs as a container on the same private Compose network by default.',
    'Containers communicate with each other using service names, not localhost.',
    'For example, the FastAPI backend should connect to PostgreSQL using the database service name such as db or postgres as the hostname.',
    'Inside the backend container, localhost refers to the backend container itself, not the database container.',
    'For reliable startup, I would also use health checks or startup dependency handling so the backend does not try to connect before PostgreSQL is ready.',
  ].join(' ');
}

function buildLikelyFollowups(missingConcepts = []) {
  const normalized = missingConcepts.map((item) => String(item).toLowerCase());

  const followups = [];

  if (
    normalized.some(
      (item) =>
        item.includes('internal') ||
        item.includes('network') ||
        item.includes('service')
    )
  ) {
    followups.push(
      'How do Docker Compose services discover each other on the internal network?'
    );
  }

  if (
    normalized.some(
      (item) =>
        item.includes('database') ||
        item.includes('hostname') ||
        item.includes('localhost')
    )
  ) {
    followups.push(
      'Why should the backend use db or postgres instead of localhost to connect to the database?'
    );
  }

  if (
    normalized.some(
      (item) =>
        item.includes('startup') ||
        item.includes('dependency') ||
        item.includes('health')
    )
  ) {
    followups.push(
      'How would you prevent the backend from starting before the database is ready?'
    );
  }

  if (followups.length === 0) {
    followups.push(
      'Can you explain one production issue you might face with this setup?'
    );
  }

  return followups;
}

function normalizeMockAnswerFeedback({
  evaluationResult = {},
  answerText = '',
  question = '',
}) {
  const missingConcepts = firstArray(
    evaluationResult.missingConcepts,
    evaluationResult.missing_concepts,
    evaluationResult.missingPoints,
    evaluationResult.missing_points
  );

  const coveredConcepts = firstArray(
    evaluationResult.coveredConcepts,
    evaluationResult.covered_concepts
  );

  const weaknessTags = firstArray(
    evaluationResult.weaknessTags,
    evaluationResult.weakness_tags
  );

  const likelyFollowups = firstArray(
    evaluationResult.likelyFollowups,
    evaluationResult.likely_followups
  );

  const score =
    evaluationResult.score ??
    evaluationResult.overallScore ??
    evaluationResult.overall_score ??
    null;

  const riskScore =
    evaluationResult.riskScore ??
    evaluationResult.risk_score ??
    null;

  const riskLevel =
    evaluationResult.riskLevel ||
    evaluationResult.risk_level ||
    '';

  const verdict = evaluationResult.verdict || '';

  return {
    question: evaluationResult.question || question || '',
    answerText,
    answer_text: answerText,

    score,
    overallScore: score,
    overall_score: score,

    verdict,
    riskScore,
    risk_score: riskScore,
    riskLevel,
    risk_level: riskLevel,

    clarityScore:
      evaluationResult.clarityScore ??
      evaluationResult.clarity_score ??
      toScoreOutOfTen(score),

    technicalScore:
      evaluationResult.technicalScore ??
      evaluationResult.technical_score ??
      toScoreOutOfTen(score),

    specificityScore:
      evaluationResult.specificityScore ??
      evaluationResult.specificity_score ??
      (missingConcepts.length > 0 ? Math.max(1, toScoreOutOfTen(score) - 1) : toScoreOutOfTen(score)),

    feedback:
      evaluationResult.feedback ||
      `${verdict || 'Evaluated'} answer with ${riskLevel || 'unknown'} interview risk.`,

    missingPoints: missingConcepts,
    missing_points: missingConcepts,

    missingConcepts,
    missing_concepts: missingConcepts,

    coveredConcepts,
    covered_concepts: coveredConcepts,

    improvedAnswer:
      evaluationResult.improvedAnswer ||
      evaluationResult.improved_answer ||
      buildDockerImprovedAnswer(),

    improved_answer:
      evaluationResult.improvedAnswer ||
      evaluationResult.improved_answer ||
      buildDockerImprovedAnswer(),

    likelyFollowups:
      likelyFollowups.length > 0
        ? likelyFollowups
        : buildLikelyFollowups(missingConcepts),

    likely_followups:
      likelyFollowups.length > 0
        ? likelyFollowups
        : buildLikelyFollowups(missingConcepts),

    weakAreaTags: weaknessTags,
    weak_area_tags: weaknessTags,

    weaknessTags,
    weakness_tags: weaknessTags,

    source:
      evaluationResult.source ||
      evaluationResult.executionMode ||
      evaluationResult.execution_mode ||
      'mock_answer_evaluator',
  };
}


function createId(prefix) {
  if (globalThis.crypto?.randomUUID) {
    return `${prefix}_${globalThis.crypto.randomUUID()}`;
  }

  return `${prefix}_${Date.now()}`;
}

function getExternalMissionId(missionState) {
  return (
    missionState?.mission?.external_mission_id ||
    missionState?.mission?.externalMissionId ||
    missionState?.mission?.id ||
    missionState?.external_mission_id ||
    missionState?.externalMissionId ||
    missionState?.id
  );
}

function getExternalProfileId(missionState) {
  return (
    missionState?.mission?.external_profile_id ||
    missionState?.mission?.candidateProfileId ||
    missionState?.candidateProfile?.external_profile_id ||
    missionState?.candidateProfile?.id ||
    missionState?.external_profile_id ||
    'profile_varshith'
  );
}

function updateWeaknessMemory({ weaknessMemory = [], weakAreaTags }) {
  return weaknessMemory.map((weakness) => {
    if (!weakAreaTags.includes(weakness.tag)) {
      return weakness;
    }

    const nextCount = weakness.count + 1;

    return {
      ...weakness,
      count: nextCount,
      severity:
        nextCount >= 3 ? 'High' : nextCount === 2 ? 'Medium' : 'Low',
      lastSeenAt: new Date().toISOString(),
    };
  });
}

function regeneratePracticePlan() {
  return [
    'Explain Docker Compose service discovery.',
    'Explain localhost vs service names inside containers.',
    'Explain docker run vs docker start.',
    'Explain Docker Compose health checks and startup dependencies.',
    'Give a 60-second explanation of Inventory System deployment.',
  ];
}

function buildHistoryPayload({
  updatedMissionState,
  updatedMission,
  externalMissionId,
  externalProfileId,
  timestamp,
  previousMissionState,
}) {
  return {
    ...updatedMissionState,

    // Root-level dashboard fields for V2.3 mission history.
    id: externalMissionId,
    external_mission_id: externalMissionId,
    external_profile_id: externalProfileId,
    roleTitle: updatedMission.roleTitle,
    company: updatedMission.companyName,
    companyName: updatedMission.companyName,
    status: updatedMission.status,
    decision: updatedMission.decision,
    evidenceFitScore: updatedMission.evidenceFitScore,
    interviewRiskScore: updatedMission.riskScore,
    riskScore: updatedMission.riskScore,
    riskLevel: updatedMission.riskLevel,
    nextAction: updatedMission.nextAction,

    // Preserve sync metadata if this mission was already synced.
    sync_status:
      previousMissionState?.sync_status ||
      previousMissionState?.mission?.sync_status ||
      'not_synced',
    lastSyncedAt:
      previousMissionState?.lastSyncedAt ||
      previousMissionState?.mission?.lastSyncedAt ||
      null,
    lastSyncSummary:
      previousMissionState?.lastSyncSummary ||
      previousMissionState?.mission?.lastSyncSummary ||
      null,

    last_updated_at: timestamp,
    updatedAt: timestamp,
  };
}

export function runLocalMockAnswerEvaluation({
  missionState = {},
  answerText,
  question,
  attemptId,
  attemptNumber,
}) {
  const timestamp = new Date().toISOString();
  const externalMissionId =
    getExternalMissionId(missionState) || 'mission_unknown';
  const externalProfileId = getExternalProfileId(missionState);

  const weakAreaTags = [
    'docker_compose_networking',
    'project_specificity',
    'service_discovery',
  ];

  const mockAnswerId = attemptId || createId('mock_answer');

  const mockAnswer = {
    id: mockAnswerId,
    external_mock_answer_id: mockAnswerId,
    external_mission_id: externalMissionId,
    missionId:
      missionState?.mission?.id ||
      missionState?.missionId ||
      missionState?.id ||
      externalMissionId,
    question:
      question ||
      'Explain how Docker Compose networking works in your Inventory System.',
    answerText,
    createdAt: timestamp,
    attemptId,
    attempt_id: attemptId,
    attemptNumber,
    attempt_number: attemptNumber,
  };

  const feedback = {
    id: createId('feedback'),
    mockAnswerId: mockAnswer.id,
    external_mock_answer_id: mockAnswer.external_mock_answer_id,
    question: mockAnswer.question,
    answerText,
    clarityScore: 6,
    technicalScore: 4,
    specificityScore: 3,
    missingPoints: [
      'Did not mention internal Docker network.',
      'Did not mention service discovery by service name.',
      'Did not mention backend connecting to db hostname.',
      'Did not mention why localhost would be wrong inside the backend container.',
      'Did not mention health checks or startup dependency.',
    ],
    improvedAnswer:
      'In my Inventory System, Docker Compose created a private network for the frontend, backend, and PostgreSQL services. The FastAPI backend connects to PostgreSQL using the database service name, such as db, instead of localhost. This works because Compose provides DNS-based service discovery inside the network. I used separate Dockerfiles and Compose configuration so the system could be reproduced locally with one command.',
    likelyFollowups: [
      'What is the difference between docker run and docker start?',
      'What happens if the database starts after the backend?',
      'Why does the backend use db instead of localhost?',
      'How do health checks help in Docker Compose?',
    ],
    weakAreaTags,
  };

  const updatedWeaknessMemory = updateWeaknessMemory({
    weaknessMemory:
      missionState.weaknessMemory || missionState.weakness_memory || [],
    weakAreaTags,
  });

  const updatedPracticePlan = regeneratePracticePlan();

  const updatedRiskScore = calculateRisk(
    missionState.evidenceMatches || missionState.evidence_matches || [],
    updatedWeaknessMemory
  );

  const updatedMission = {
    ...missionState.mission,
    external_mission_id: externalMissionId,
    external_profile_id: externalProfileId,
    status: 'practice_plan_updated',
    riskScore: updatedRiskScore,
    riskLevel: getRiskLevel(updatedRiskScore),
    nextAction: getNextAction({
      evidenceFitScore: missionState?.mission?.evidenceFitScore,
      riskScore: updatedRiskScore,
    }),
    updatedAt: timestamp,
  };

  const score = Math.round(
    (feedback.clarityScore +
      feedback.technicalScore +
      feedback.specificityScore) /
      3
  );

  const verdict =
    score >= 7 ? 'strong' : score >= 5 ? 'needs_polish' : 'needs_practice';

  return {
    score,
    verdict,
    feedback,
    riskScore: updatedRiskScore,
    risk_score: updatedRiskScore,
    weaknessTags: weakAreaTags,
    weakness_tags: weakAreaTags,
    weaknessMemory: updatedWeaknessMemory,
    weakness_memory: updatedWeaknessMemory,
    practicePlan: updatedPracticePlan,
    practice_plan: updatedPracticePlan,
    mockAnswer,
    mock_answer: mockAnswer,
    updatedMission,
    updated_mission: updatedMission,
    externalMissionId,
    external_mission_id: externalMissionId,
    externalProfileId,
    external_profile_id: externalProfileId,
    source: 'local_deterministic_evaluator',
    attemptId,
    attempt_id: attemptId,
    attemptNumber,
    attempt_number: attemptNumber,
  };
}

export async function evaluateMockAnswer({
  missionState = {},
  answerText,
  question,
} = {}) {
  const missionId =
    missionState?.id ||
    missionState?.missionId ||
    missionState?.external_mission_id ||
    missionState?.mission?.id ||
    missionState?.mission?.external_mission_id ||
    'mission_unknown';

  const attemptId = createAttemptId({ missionId, answerText });
  const attemptNumber = getNextAttemptNumber(missionState);

  const executionPayload = {
    missionId,
    attemptId,
    attemptNumber,
    question,
    answerText,
    missionState,
    submittedAt: new Date().toISOString(),
  };

  const workflowRun = await runHirePilotMissionWorkflow(executionPayload);
  const functionRun = workflowRun.ok
    ? workflowRun
    : await runHirePilotEvaluationFunction(executionPayload);

  /**
   * Guaranteed deterministic path.
   * This preserves the existing scoring / weakness / practice-plan logic.
   */
  const localEvaluationResult = runLocalMockAnswerEvaluation({
    missionState,
    answerText,
    question,
    attemptId,
    attemptNumber,
  });

  const nativeResult =
    functionRun.ok && functionRun.result ? functionRun.result : null;

  const evaluationResult = nativeResult || localEvaluationResult;

  const normalizedFeedback = normalizeMockAnswerFeedback({
    evaluationResult,
    answerText,
    question,
  });

  const executionMode = workflowRun.ok
    ? 'lemma_workflow'
    : functionRun.ok
      ? 'lemma_function'
      : 'local_fallback';

  const latestMockAnswer = buildLatestMockAnswerRecord({
    missionState,
    answerText,
    evaluationResult,
    attemptId,
    attemptNumber,
  });

  const latestAttemptEvents = [
    createWorkflowEvent({
      type: 'mock_answer_submitted',
      label: 'Mock answer submitted',
      description: 'Candidate submitted a mock interview answer.',
      attemptId,
      source: executionMode,
      metadata: { attemptNumber },
    }),
    createWorkflowEvent({
      type: 'mock_answer_evaluated',
      label: 'Mock answer evaluated',
      description:
        'HirePilot evaluated the answer for explanation quality and interview risk.',
      attemptId,
      source: executionMode,
      metadata: {
        score: evaluationResult.score,
        verdict: evaluationResult.verdict,
        riskScore:
          evaluationResult.riskScore || evaluationResult.risk_score,
      },
    }),
    createWorkflowEvent({
      type: 'weakness_memory_updated',
      label: 'Weakness memory updated',
      description: 'Latest weakness tags were updated for this attempt.',
      attemptId,
      source: executionMode,
      metadata: {
        weaknessTags:
          evaluationResult.weaknessTags ||
          evaluationResult.weakness_tags ||
          [],
      },
    }),
    createWorkflowEvent({
      type: 'practice_plan_updated',
      label: 'Practice plan updated',
      description:
        'Practice plan was refreshed based on the latest answer.',
      attemptId,
      source: executionMode,
      metadata: {
        practiceItems:
          evaluationResult.practicePlan ||
          evaluationResult.practice_plan ||
          [],
      },
    }),
  ];

  const existingWorkflowEvents =
    missionState.workflowEvents || missionState.workflow_events || [];

  const workflowEvents = features.latestAttemptMode
    ? replaceMockAnswerWorkflowEvents({
        existingEvents: existingWorkflowEvents,
        latestAttemptEvents,
      })
    : [...existingWorkflowEvents, ...latestAttemptEvents];

  const existingMockAnswers =
    missionState.mockAnswers || missionState.mock_answers || [];

  const updatedMission =
    evaluationResult.updatedMission ||
    evaluationResult.updated_mission ||
    localEvaluationResult.updatedMission;

  const weaknessMemory =
    evaluationResult.weaknessMemory ||
    evaluationResult.weakness_memory ||
    localEvaluationResult.weaknessMemory;

  const practicePlan =
    evaluationResult.practicePlan ||
    evaluationResult.practice_plan ||
    localEvaluationResult.practicePlan;

  const timestamp = new Date().toISOString();

  const updatedMissionState = {
    ...missionState,
  
    mission: updatedMission,
  
    feedback: normalizedFeedback,
    mockAnswerFeedback: normalizedFeedback,
    mock_answer_feedback: normalizedFeedback,
  
    weaknessMemory,
    weakness_memory: weaknessMemory,
  
    practicePlan,
    practice_plan: practicePlan,
  
    mockAnswers: features.latestAttemptMode
      ? [latestMockAnswer]
      : [...existingMockAnswers, latestMockAnswer],
  
    mock_answers: features.latestAttemptMode
      ? [latestMockAnswer]
      : [...existingMockAnswers, latestMockAnswer],
  
    workflowEvents,
    workflow_events: workflowEvents,
  
    latestAttemptId: attemptId,
    latest_attempt_id: attemptId,
  
    latestAttemptNumber: attemptNumber,
    latest_attempt_number: attemptNumber,
  
    executionMode,
    execution_mode: executionMode,
  
    mockAnswerExecutionMode: executionMode,
    mock_answer_execution_mode: executionMode,
  
    nativeFunctionAttempted: features.nativeLemmaFunctionPath,
    native_function_attempted: features.nativeLemmaFunctionPath,
  
    nativeWorkflowAttempted: features.nativeLemmaWorkflowPath,
    native_workflow_attempted: features.nativeLemmaWorkflowPath,
  
    updatedAt: timestamp,
    updated_at: timestamp,
  };

  saveMissionToHistory(
    buildHistoryPayload({
      updatedMissionState,
      updatedMission,
      externalMissionId:
        evaluationResult.externalMissionId ||
        evaluationResult.external_mission_id ||
        localEvaluationResult.externalMissionId ||
        missionId,
      externalProfileId:
        evaluationResult.externalProfileId ||
        evaluationResult.external_profile_id ||
        localEvaluationResult.externalProfileId,
      timestamp,
      previousMissionState: missionState,
    })
  );

  return updatedMissionState;
}