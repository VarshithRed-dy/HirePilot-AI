import {
  calculateRisk,
  getNextAction,
  getRiskLevel,
} from '../core/scoring';

function createId(prefix) {
  if (crypto?.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }

  return `${prefix}_${Date.now()}`;
}

function createWorkflowEvent({ step, summary, artifactTable = null, artifactRecordId = null }) {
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

export function evaluateMockAnswer({ missionState, answerText }) {
  const weakAreaTags = [
    'docker_compose_networking',
    'project_specificity',
    'service_discovery',
  ];

  const mockAnswer = {
    id: createId('mock_answer'),
    missionId: missionState.mission.id,
    question: 'Explain how Docker Compose networking works in your Inventory System.',
    answerText,
    createdAt: new Date().toISOString(),
  };

  const feedback = {
    id: createId('feedback'),
    mockAnswerId: mockAnswer.id,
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
    status: 'practice_plan_updated',
    riskScore: updatedRiskScore,
    riskLevel: getRiskLevel(updatedRiskScore),
    nextAction: getNextAction({
      evidenceFitScore: missionState.mission.evidenceFitScore,
      riskScore: updatedRiskScore,
    }),
    updatedAt: new Date().toISOString(),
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
      summary: 'Updated Docker Compose networking, service discovery, and project specificity weakness memory.',
      artifactTable: 'weakness_memory',
      artifactRecordId: missionState.mission.candidateProfileId,
    }),
    createWorkflowEvent({
      step: 'practice_plan_updated',
      summary: 'Regenerated practice plan from the mock answer gaps.',
      artifactTable: 'battle_plan_items',
      artifactRecordId: missionState.mission.id,
    }),
  ];

  return {
    ...missionState,
    mission: updatedMission,
    mockAnswers: [...missionState.mockAnswers, mockAnswer],
    feedback,
    weaknessMemory: updatedWeaknessMemory,
    practicePlan: updatedPracticePlan,
    workflowEvents: [...missionState.workflowEvents, ...newWorkflowEvents],
  };
}