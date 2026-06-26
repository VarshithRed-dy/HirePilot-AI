export function evaluateMockAnswer({ answerText, weaknessMemory }) {
  const weakAreaTags = [
    'docker_compose_networking',
    'project_specificity',
    'service_discovery',
  ];

  const feedback = {
    question: 'Explain how Docker Compose networking works in your Inventory System.',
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

  const updatedWeaknessMemory = weaknessMemory.map((weakness) => {
    if (!weakAreaTags.includes(weakness.tag)) {
      return weakness;
    }

    const nextCount = weakness.count + 1;

    return {
      ...weakness,
      count: nextCount,
      severity:
        nextCount >= 3 ? 'High' : nextCount === 2 ? 'Medium' : 'Low',
    };
  });

  const updatedPracticePlan = [
    'Explain Docker Compose service discovery.',
    'Explain localhost vs service names inside containers.',
    'Explain docker run vs docker start.',
    'Explain Docker Compose health checks and startup dependencies.',
    'Give a 60-second explanation of Inventory System deployment.',
  ];

  const newWorkflowEvents = [
    {
      step: 'mock_answer_submitted',
      status: 'completed',
      summary: 'Saved weak Docker Compose mock answer.',
    },
    {
      step: 'mock_answer_evaluated',
      status: 'completed',
      summary: 'Identified missing Docker networking and service discovery concepts.',
    },
    {
      step: 'weakness_memory_updated',
      status: 'completed',
      summary: 'Updated Docker Compose networking, service discovery, and project specificity weakness memory.',
    },
    {
      step: 'practice_plan_updated',
      status: 'completed',
      summary: 'Regenerated practice plan based on mock answer gaps.',
    },
  ];

  return {
    feedback,
    updatedWeaknessMemory,
    updatedPracticePlan,
    newWorkflowEvents,
  };
}