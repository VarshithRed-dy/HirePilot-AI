export const REQUIREMENT_RULES = [
    {
      id: 'fastapi_backend',
      title: 'FastAPI / Python backend APIs',
      category: 'Backend',
      keywords: ['fastapi', 'python', 'rest api', 'backend api', 'api development'],
      importanceHints: ['required', 'must have', 'backend', 'api'],
      interviewProbe:
        'Explain how you would design and structure a production-ready FastAPI backend service.',
    },
    {
      id: 'node_backend',
      title: 'Node.js backend APIs',
      category: 'Backend',
      keywords: ['node.js', 'nodejs', 'express', 'nestjs', 'backend api'],
      importanceHints: ['required', 'must have', 'backend', 'api'],
      interviewProbe:
        'Explain how you would structure a Node.js backend API and handle errors, validation, and service boundaries.',
    },
    {
      id: 'sql_database',
      title: 'SQL database design',
      category: 'Database',
      keywords: ['sql', 'postgresql', 'mysql', 'relational database', 'database design'],
      importanceHints: ['required', 'must have', 'sql', 'database'],
      interviewProbe:
        'Explain how you design relational tables, indexes, and transactions for a backend system.',
    },
    {
      id: 'nosql_database',
      title: 'NoSQL database usage',
      category: 'Database',
      keywords: ['mongodb', 'dynamodb', 'nosql', 'document database'],
      importanceHints: ['required', 'database'],
      interviewProbe:
        'Explain when you would choose NoSQL over a relational database and what tradeoffs you would consider.',
    },
    {
      id: 'docker_compose',
      title: 'Docker / Docker Compose',
      category: 'DevOps',
      keywords: ['docker', 'docker compose', 'container', 'containerization'],
      importanceHints: ['docker', 'deployment', 'container'],
      interviewProbe:
        'Explain how services communicate inside Docker Compose and why localhost can be wrong inside a container.',
    },
    {
      id: 'kubernetes',
      title: 'Kubernetes deployment',
      category: 'DevOps',
      keywords: ['kubernetes', 'k8s', 'helm', 'pods', 'deployment'],
      importanceHints: ['deployment', 'platform', 'cloud'],
      interviewProbe:
        'Explain how you would deploy and scale a backend service on Kubernetes.',
    },
    {
      id: 'aws_cloud',
      title: 'AWS / cloud deployment',
      category: 'Cloud',
      keywords: ['aws', 'cloud', 'ec2', 'lambda', 's3', 'ecs', 'eks', 'cloud deployment'],
      importanceHints: ['cloud', 'deployment', 'aws'],
      interviewProbe:
        'Explain how you would deploy this application to AWS and what services you would use.',
    },
    {
      id: 'ci_cd',
      title: 'CI/CD pipelines',
      category: 'DevOps',
      keywords: ['ci/cd', 'cicd', 'github actions', 'jenkins', 'pipeline', 'deployment pipeline'],
      importanceHints: ['pipeline', 'deployment'],
      interviewProbe:
        'Explain how you would design a CI/CD pipeline for testing and deploying this application.',
    },
    {
      id: 'testing',
      title: 'Automated testing',
      category: 'Testing',
      keywords: ['unit testing', 'integration testing', 'automated testing', 'pytest', 'jest', 'testing'],
      importanceHints: ['testing', 'quality'],
      interviewProbe:
        'Explain your testing strategy for backend APIs, including unit, integration, and regression tests.',
    },
    {
      id: 'frontend_react',
      title: 'React frontend development',
      category: 'Frontend',
      keywords: ['react', 'frontend', 'typescript', 'javascript', 'ui', 'vite'],
      importanceHints: ['frontend', 'ui'],
      interviewProbe:
        'Explain how you structure a React application and manage state, API calls, and reusable components.',
    },
    {
      id: 'system_design',
      title: 'System design and architecture',
      category: 'Architecture',
      keywords: ['system design', 'architecture', 'scalable', 'distributed systems', 'microservices'],
      importanceHints: ['architecture', 'design', 'scale'],
      interviewProbe:
        'Walk through how you would design this system end to end and explain the major tradeoffs.',
    },
    {
      id: 'concurrency',
      title: 'Concurrency and reliability',
      category: 'Backend',
      keywords: ['concurrency', 'parallel', 'async', 'thread', 'race condition', 'reliability'],
      importanceHints: ['reliable', 'scale', 'performance'],
      interviewProbe:
        'Explain how you would handle concurrent requests, race conditions, and reliable state updates.',
    },
  ];