export const seededRequirements = [
  {
    id: 'req_backend',
    requirement: 'Build backend APIs using Python/FastAPI',
    importance: 'Must-have',
    category: 'backend',
  },
  {
    id: 'req_database',
    requirement: 'Work with SQL databases such as PostgreSQL',
    importance: 'Must-have',
    category: 'database',
  },
  {
    id: 'req_docker',
    requirement: 'Use Docker or Docker Compose',
    importance: 'Important',
    category: 'docker',
  },
  {
    id: 'req_concurrency',
    requirement: 'Understand concurrency and reliable backend workflows',
    importance: 'Important',
    category: 'concurrency',
  },
  {
    id: 'req_cloud',
    requirement: 'Exposure to AWS or cloud deployment',
    importance: 'Nice-to-have',
    category: 'cloud',
  },
];

export const seededEvidenceMatches = [
  {
    id: 'ev_backend',
    requirementId: 'req_backend',
    candidateEvidence:
      'Finance Tracker API and Inventory System used FastAPI, SQLAlchemy, authentication, and backend route design.',
    verdict: 'Strong',
    reason: 'Direct backend API project evidence.',
    tags: ['fastapi', 'backend_api'],
  },
  {
    id: 'ev_database',
    requirementId: 'req_database',
    candidateEvidence:
      'Inventory System used PostgreSQL and SQLAlchemy. Finance Tracker used SQLite/PostgreSQL concepts.',
    verdict: 'Strong',
    reason: 'Direct SQL and database project evidence.',
    tags: ['postgresql', 'sqlalchemy', 'transactions'],
  },
  {
    id: 'ev_docker',
    requirementId: 'req_docker',
    candidateEvidence:
      'Inventory System used Docker Compose with backend, frontend, PostgreSQL, and nginx.',
    verdict: 'Strong',
    reason:
      'Strong practical evidence, but interview explanation risk remains high.',
    tags: ['docker_compose_networking', 'service_discovery'],
  },
  {
    id: 'ev_concurrency',
    requirementId: 'req_concurrency',
    candidateEvidence:
      'Concurrent Key-Value Store used C++17, thread pool, mutexes, and condition variables.',
    verdict: 'Strong',
    reason: 'Good practical concurrency evidence.',
    tags: ['concurrency', 'race_condition_explanation'],
  },
  {
    id: 'ev_cloud',
    requirementId: 'req_cloud',
    candidateEvidence: 'No direct AWS project evidence found.',
    verdict: 'Missing',
    reason: 'Cloud exposure is not strongly demonstrated.',
    tags: ['cloud'],
  },
];

export const seededRiskFactors = [
  {
    area: 'Docker Compose',
    jobNeed: 'Required for local development and deployment',
    candidateEvidence:
      'Inventory System used Docker Compose with backend, frontend, PostgreSQL, and nginx.',
    weaknessMemory: 'Known weak area',
    riskLevel: 'High',
    reason:
      'Candidate has evidence, but may fail if asked to explain service discovery, internal Docker networking, or localhost vs service names.',
  },
  {
    area: 'Project Defense',
    jobNeed: 'Required in fresher technical interviews',
    candidateEvidence: 'Three strong projects are available.',
    weaknessMemory: 'Known weak area',
    riskLevel: 'Medium-High',
    reason:
      'Candidate needs sharper project-specific explanations under pressure.',
  },
  {
    area: 'SQL Transactions',
    jobNeed: 'Important for backend workflow reliability',
    candidateEvidence:
      'Inventory order placement includes atomic stock deduction and order creation.',
    weaknessMemory: 'No weakness yet',
    riskLevel: 'Medium',
    reason:
      'Evidence exists, but transaction rollback explanation should be practiced.',
  },
  {
    area: 'PostgreSQL',
    jobNeed: 'Required database skill',
    candidateEvidence: 'Used PostgreSQL and SQLAlchemy in backend projects.',
    weaknessMemory: 'No weakness yet',
    riskLevel: 'Low',
    reason: 'Strong evidence with no known explanation weakness.',
  },
];

export const seededBattlePlan = [
  'Explain Docker Compose networking in Inventory System.',
  'Explain docker run vs docker start.',
  'Walk through atomic order placement and rollback.',
  'Explain race condition prevention in inventory/order systems.',
  'Prepare a 60-second “why this company” answer.',
];

export const seededMockFeedback = {
  question: 'Explain how Docker Compose networking works in your Inventory System.',
  weakAnswer:
    'Docker Compose helps run backend, frontend, and database together.',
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
};

export const seededWeaknessMemory = [
  {
    tag: 'docker_compose_networking',
    label: 'Docker Compose networking',
    before: 1,
    after: 2,
  },
  {
    tag: 'project_specificity',
    label: 'Project specificity',
    before: 0,
    after: 1,
  },
  {
    tag: 'service_discovery',
    label: 'Service discovery',
    before: 0,
    after: 1,
  },
];

export const seededUpdatedPracticePlan = [
  'Docker Compose service discovery',
  'localhost vs service names inside containers',
  'docker run vs docker start',
  'Docker Compose health checks and startup dependencies',
  '60-second explanation of Inventory System deployment',
];

export const seededWorkflowEvents = [
  'mission_created',
  'candidate_profile_loaded',
  'requirements_extracted',
  'evidence_matched',
  'evidence_fit_scored',
  'interview_risk_scored',
  'battle_plan_created',
  'mock_answer_submitted',
  'mock_answer_evaluated',
  'weakness_memory_updated',
  'practice_plan_updated',
];


export const initialWeaknessMemory = [
  {
    tag: 'docker_compose_networking',
    label: 'Docker Compose networking',
    count: 1,
    severity: 'Medium',
  },
  {
    tag: 'project_specificity',
    label: 'Project-specific explanation',
    count: 0,
    severity: 'Low',
  },
  {
    tag: 'service_discovery',
    label: 'Service discovery',
    count: 0,
    severity: 'Low',
  },
];

export const initialPracticePlan = [
  'Explain Docker basics.',
  'Review transactions and rollback.',
  'Prepare Inventory System project intro.',
  'Prepare 60-second why-company answer.',
];

export const initialWorkflowEvents = [
  {
    step: 'mission_created',
    status: 'completed',
    summary: 'Created Job Mission for Acme AI Backend Developer role.',
  },
  {
    step: 'candidate_profile_loaded',
    status: 'completed',
    summary: 'Loaded Varshith candidate profile and project evidence.',
  },
  {
    step: 'requirements_extracted',
    status: 'completed',
    summary: 'Extracted five job requirements from the job description.',
  },
  {
    step: 'evidence_matched',
    status: 'completed',
    summary: 'Matched candidate projects to job requirements.',
  },
  {
    step: 'evidence_fit_scored',
    status: 'completed',
    summary: 'Calculated evidence fit using deterministic scoring.',
  },
  {
    step: 'interview_risk_scored',
    status: 'completed',
    summary: 'Calculated interview risk using weakness memory.',
  },
  {
    step: 'battle_plan_created',
    status: 'completed',
    summary: 'Generated initial interview battle plan.',
  },
];