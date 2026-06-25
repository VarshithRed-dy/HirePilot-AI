export const seededEvidenceMatches = [
    {
      id: "ev_fastapi",
      requirementId: "req_fastapi",
      candidateEvidence:
        "Finance Tracker API and Inventory System used FastAPI, SQLAlchemy, JWT, and REST API design.",
      verdict: "Strong",
      score: 1,
      reason: "Direct backend API project evidence.",
      tags: ["fastapi", "backend_api"],
    },
    {
      id: "ev_postgres",
      requirementId: "req_postgres",
      candidateEvidence:
        "Inventory System used PostgreSQL and order placement logic; Finance Tracker used SQLAlchemy and database models.",
      verdict: "Strong",
      score: 1,
      reason: "Direct database project evidence.",
      tags: ["postgresql", "transactions"],
    },
    {
      id: "ev_docker",
      requirementId: "req_docker",
      candidateEvidence:
        "Inventory System used Docker Compose with backend, frontend, PostgreSQL, and nginx.",
      verdict: "Strong",
      score: 1,
      reason: "Strong practical evidence, but explanation risk exists.",
      tags: ["docker_compose_networking", "service_discovery"],
    },
    {
      id: "ev_concurrency",
      requirementId: "req_concurrency",
      candidateEvidence:
        "Concurrent Key-Value Store used C++17, thread pool, mutexes, and condition variables.",
      verdict: "Strong",
      score: 1,
      reason: "Direct concurrency project evidence.",
      tags: ["concurrency", "race_conditions"],
    },
    {
      id: "ev_aws",
      requirementId: "req_aws",
      candidateEvidence: "No direct AWS project evidence found.",
      verdict: "Missing",
      score: 0,
      reason: "No credible evidence in candidate profile.",
      tags: ["aws"],
    },
  ];