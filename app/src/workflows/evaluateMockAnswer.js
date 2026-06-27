import {
  calculateRisk,
  getNextAction,
  getRiskLevel,
} from '../core/scoring';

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
    workflowName: 'evaluate_mock_answer',
    step,
    status: 'completed',
    summary,
    artifactTable,
    artifactRecordId,
    createdAt: new Date().toISOString(),
  };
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

function updateWeaknessMemory({ weaknessMemory, weakAreaTags }) {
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

export function evaluateMockAnswer({ missionState, answerText }) {
  const timestamp = new Date().toISOString();
  const externalMissionId = getExternalMissionId(missionState);
  const externalProfileId = getExternalProfileId(missionState);

  const weakAreaTags = [
    'docker_compose_networking',
    'project_specificity',
    'service_discovery',
  ];

  const mockAnswerId = createId('mock_answer');

  const mockAnswer = {
    id: mockAnswerId,
    external_mock_answer_id: mockAnswerId,
    external_mission_id: externalMissionId,
    missionId: missionState.mission.id,
    question: 'Explain how Docker Compose networking works in your Inventory System.',
    answerText,
    createdAt: timestamp,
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
    weaknessMemory: missionState.weaknessMemory,
    weakAreaTags,
  });

  const updatedPracticePlan = regeneratePracticePlan();

  const updatedRiskScore = calculateRisk(
    missionState.evidenceMatches,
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
      evidenceFitScore: missionState.mission.evidenceFitScore,
      riskScore: updatedRiskScore,
    }),
    updatedAt: timestamp,
  };

  const newWorkflowEvents = [
    createWorkflowEvent({
      step: 'mock_answer_submitted',
      summary: 'Saved Docker Compose mock answer.',
      artifactTable: 'mock_answers',
      artifactRecordId: mockAnswer.id,
    }),
    createWorkflowEvent({
      step: 'mock_answer_evaluated',
      summary: 'Evaluated mock answer and identified missing Docker networking concepts.',
      artifactTable: 'mock_answers',
      artifactRecordId: mockAnswer.id,
    }),
    createWorkflowEvent({
      step: 'weakness_memory_updated',
      summary:
        'Updated Docker Compose networking, service discovery, and project specificity weakness memory.',
      artifactTable: 'weakness_memory',
      artifactRecordId: externalProfileId,
    }),
    createWorkflowEvent({
      step: 'practice_plan_updated',
      summary: 'Regenerated practice plan from the mock answer gaps.',
      artifactTable: 'practice_plan_items',
      artifactRecordId: externalMissionId,
    }),
  ];

  const updatedMissionState = {
    ...missionState,
    mission: updatedMission,
    mockAnswers: [...missionState.mockAnswers, mockAnswer],
    feedback,
    weaknessMemory: updatedWeaknessMemory,
    practicePlan: updatedPracticePlan,
    workflowEvents: [...missionState.workflowEvents, ...newWorkflowEvents],
  };

  saveMissionToHistory(
    buildHistoryPayload({
      updatedMissionState,
      updatedMission,
      externalMissionId,
      externalProfileId,
      timestamp,
      previousMissionState: missionState,
    })
  );

  return updatedMissionState;
}