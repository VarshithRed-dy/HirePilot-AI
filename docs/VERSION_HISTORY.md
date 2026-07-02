# HirePilot AI — Version History

This document tracks the major product milestones for HirePilot AI.

Final submission version:

```text
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Core product insight:

```text
Evidence Fit ≠ Interview Readiness
```

HirePilot AI proves that a candidate can have strong project evidence for a job requirement but still carry interview risk if they cannot explain that evidence clearly under pressure.

---

## Version 1 / Phase 5 — Hosted Lemma MVP

Status: Complete

This version established the first stable MVP and proved the core product loop.

Completed:

```text
Hosted Lemma app
Lemma auth in hosted mode
Localhost cloud-sync guard
Seeded Job Mission
Evidence Fit scoring
Interview Risk scoring
Mock answer flow
Weakness memory
Practice plan update
Workflow trace
Lemma table schemas
Lemma hosted deployment
```

Core product insight proven:

```text
Evidence Fit ≠ Interview Readiness
```

Example proven in MVP:

```text
Candidate has project evidence for Docker Compose,
but weak explanation creates interview-readiness risk.
```

Known limitation:

```text
The MVP used seeded mission data and did not yet support live job description extraction or candidate evidence matching.
```

---

## V2.1 — Idempotent Lemma Sync

Status: Complete

Goal:

```text
Prevent repeated hosted sync from creating duplicate records.
```

Implemented:

```text
Frontend local sync registry
External ID based tracking
Lemma bulk create/update path
Created / Updated / Skipped sync summary
Double-click sync protection
workflow_events deferred from frontend sync
```

Registry key:

```text
hirepilot.lemmaSyncRegistry.v2
```

Synced core tables:

```text
candidate_profiles
job_missions
job_requirements
evidence_matches
mock_answers
```

Deferred table:

```text
workflow_events
```

Known limitation:

```text
Idempotency is local-browser based. True server-side upsert is planned for a later version.
```

---

## V2.2 — Expanded Data Model

Status: Complete

Goal:

```text
Materialize nested Job Mission artifacts into structured records.
```

Added expanded artifact tables:

```text
risk_factors
battle_plan_items
weakness_memory
practice_plan_items
mission_snapshots
```

Implemented:

```text
Expanded artifact builder
Risk factor materialization
Battle plan materialization
Weakness memory materialization
Practice plan materialization
Mission snapshot generation
State Inspector support for expanded counts
```

V2.2 expanded artifact path:

```text
Mission State
→ Expanded Artifact Builder
→ Risk Factors
→ Battle Plan Items
→ Weakness Memory
→ Practice Plan Items
→ Mission Snapshot
→ State Inspector
→ Guarded Lemma Sync
```

Known limitation:

```text
mission_snapshots are generated locally but later deferred from frontend sync due to hosted schema stability concerns.
```

---

## V2.3 — Mission History Dashboard

Status: Complete

Goal:

```text
Add a local-first dashboard for Job Mission history.
```

Implemented:

```text
Mission history localStorage store
Mission summary index
Dashboard summary cards
Mission history table
Filters and search
Mission status badge
Sync status badge
Mission detail loading by missionId
Sync metadata saved to mission history
```

LocalStorage keys:

```text
hirepilot.missions.v3
hirepilot.missionIndex.v3
```

Dashboard capabilities:

```text
Total Missions
Average Evidence Fit
Average Interview Risk
High-Risk Missions
Ready / Apply status
Top weakness
Sync status
Mission detail navigation
```

Design decision:

```text
Dashboard is local-first because the hosted frontend SDK does not expose reliable records.list access.
```

Known limitation:

```text
Mission history is browser-local until a future server-side/native Lemma read path is added.
```

---

## V2.4 — Live Job Description Extraction

Status: Complete

Goal:

```text
Allow users to paste a real job description and create a Job Mission from extracted requirements.
```

Implemented:

```text
Job Description input panel
Deterministic requirement extraction
Requirement rules
Requirement review/edit flow
Add/remove custom requirement
Mission creation from reviewed requirements
Requirement source metadata
Evidence Fit Table compatibility with extracted requirement fields
Keyword-based placeholder evidence matching
Dashboard compatibility
Lemma sync compatibility
```

Final V2.4 flow:

```text
Paste JD
→ Extract Requirements
→ Review/Edit Requirements
→ Create Job Mission
→ Evidence Fit
→ Interview Risk
→ Mock Answer
→ Weakness Memory
→ Practice Plan
→ Dashboard
→ Lemma Sync
```

Known limitations:

```text
Extraction is deterministic, not LLM-based.
Evidence matching is still keyword/rule based.
workflow_events are deferred from frontend sync.
mission_snapshots are deferred from frontend sync.
```

---

## V2.5 — Candidate Evidence Matching

Status: Complete

Goal:

```text
Replace placeholder evidence matching with candidate-profile-based evidence matching.
```

Implemented:

```text
Candidate evidence library
Deterministic requirement-to-evidence matching
Evidence confidence scoring
Strong / Partial / Missing verdicts
Evidence risk level
Interview risk reason
Matched keyword display
Evidence review/edit flow
Reviewed evidence used in mission creation
Evidence Fit Table upgraded for candidate evidence fields
Mission Detail support for Evidence Source
Lemma sync compatibility for schema-safe evidence fields
```

Candidate evidence library includes:

```text
Inventory and Finance API projects
PostgreSQL / SQLAlchemy persistence layer
Inventory System Docker Compose deployment
C++ concurrent key-value store
Project testing and validation workflow
React frontend application work
Cloud deployment evidence gap
```

Evidence match output includes:

```text
Requirement
Evidence verdict
Confidence score
Evidence title
Evidence summary
Matched keywords
Risk level
Risk reason
Evidence source
```

Product improvement:

```text
HirePilot no longer only compares requirements to keywords.
It compares job requirements against structured candidate proof.
```

Known limitations:

```text
Evidence matching is deterministic and rule-based.
Candidate evidence library is seeded/static.
Generalization to every job description is future work.
```

---

## V2.6 — Native Lemma Function Path + Latest Attempt Mode

Status: Complete — Final Submission Version

Goal:

```text
Prove native Lemma function execution for mock-answer evaluation and stabilize repeated mock-answer behavior.
```

Final version label:

```text
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Core V2.6 theme:

```text
Evidence Fit ≠ Interview Readiness
```

V2.6 proves that strong candidate evidence does not guarantee interview readiness. A candidate may have strong Docker Compose project evidence but still be high-risk if they cannot explain Docker networking, service discovery, database hostnames, localhost behavior inside containers, and startup dependencies.

---

### Native Lemma Function

Implemented native Lemma function:

```text
hirepilot_evaluate_mock_answer
```

Function purpose:

```text
Evaluate a candidate’s mock interview answer and return score, verdict, risk level, missing concepts, covered concepts, weakness tags, and practice recommendations.
```

Function proof:

```text
Weak Docker answer   → Weak / 42 / High risk
Strong Docker answer → Strong / 88 / Low risk
```

Weak answer used in final demo:

```text
Docker Compose helps run backend, frontend, and database together.
```

Final weak answer result:

```text
Verdict: Weak
Score: 42/100
Risk: High
Risk Score: 78/100
Clarity: 4/10
Technical: 4/10
Specificity: 3/10
```

Missing concepts identified:

```text
Internal Docker Network
Service Discovery by Service Name
Database Service Hostname
Localhost vs Container Hostname
Startup Dependencies and Health Checks
```

---

### Hosted Execution Path

Implemented:

```text
Guarded native Lemma function adapter
Direct top-level payload support
Function result normalization
Local deterministic fallback
Execution mode display
Native function proof card
V2.6 Execution Path panel
```

Final expected execution behavior:

Before mock answer:

```text
Execution: Not Evaluated Yet
Function attempted: No
Workflow attempted: No
```

After successful native function run:

```text
Execution: Lemma Function
Attempt #1
Function attempted: Yes
Workflow attempted: No
mockAnswerExecutionMode: lemma_function
```

Fallback behavior:

```text
If hosted browser execution is blocked or unavailable,
HirePilot uses guarded local fallback while preserving the native CLI-verified function proof.
```

---

### Latest Attempt Mode

Implemented:

```text
not_evaluated execution state
Latest attempt id
Latest attempt number
Execution mode tracking
Native function attempted flag
Native workflow attempted flag
Latest mock answer replacement
Clean workflow trace replacement
Clean weakness memory update
Clean practice plan update
```

Final Latest Attempt behavior:

```text
Before answer:
Execution: Not Evaluated Yet

After answer:
Execution: Lemma Function
Attempt #1

Repeated answers:
Latest attempt replaces noisy duplicate attempt history
```

Final clean attempt state:

```text
mock_answers: 1
workflow_events: 11
latest_attempt_events: 4
```

---

### Backend/Docker Final Demo Scenario

Final demo scenario:

```text
Backend Developer — Acme AI
```

Final extracted requirements:

```text
FastAPI / Python backend APIs — Must-have
SQL database design — Must-have
Docker / Docker Compose — Important
AWS / cloud deployment — Nice-to-have
CI/CD pipelines — Important
Automated testing — Important
```

Requirement extraction polish:

```text
Removed unsupported React frontend extraction
Removed unsupported Kubernetes extraction
Fixed broken source snippets
Normalized SQL to Must-have
Normalized Docker to Important
Normalized AWS to Nice-to-have when JD says preferred/familiarity
Kept clean 6 requirements instead of forcing noisy 8
```

Requirement extraction guard:

```text
Frontend requirements are kept only if JD explicitly mentions React/frontend/UI/JS/TS.
Kubernetes requirements are kept only if JD explicitly mentions Kubernetes/k8s/cluster/pods.
Short terms such as “ui” use word-boundary matching so words like “building” do not match incorrectly.
```

---

### Evidence Matching Polish

Improved deterministic evidence matching:

```text
Fixed confidence display from 9000% / 6500% back to 90% / 65%
Prevented Partial evidence from being upgraded to Strong only because keyword overlap was high
Calibrated CI/CD pipelines to Partial when no true CI/CD evidence exists
Calibrated Automated Testing to Partial when evidence is only project validation level
Kept Docker as Strong evidence but High interview risk
Kept AWS as Missing evidence and High risk
Reduced noisy keyword badges
```

Final evidence behavior:

```text
Docker / Docker Compose → Strong evidence / High interview risk
CI/CD pipelines → Partial evidence / Medium risk
Automated testing → Partial evidence / Medium risk
AWS / cloud deployment → Missing evidence / High risk
```

---

### Final Demo Scores

Final Backend/Docker mission state:

```text
Evidence Fit: 77/100
Interview Risk: High
Risk Score: 77/100
Docker evidence: Strong
Docker explanation risk: High
Mock answer verdict: Weak
Mock answer score: 42/100
Mock answer risk: High
```

This score combination supports the product thesis:

```text
The candidate has enough project evidence to be a possible fit,
but still needs targeted interview practice before the interview.
```

---

### Weakness Memory Polish

Implemented:

```text
Seeded Docker weakness count reset from 1 to 0
Seeded Docker severity lowered from Medium to Low
Weak answer updates Docker Compose networking count to 1
Weak answer updates Project-specific explanation count to 1
Weak answer updates Service discovery count to 1
```

Final weakness memory behavior:

```text
Weakness memory visibly changes after mock-answer evaluation.
```

---

### Practice Plan Polish

Final updated practice plan after weak Docker answer:

```text
Explain Docker Compose service networking
Clarify localhost versus container hostnames
Discuss startup dependencies and health checks
```

This completes the adaptive loop:

```text
Weak answer
→ Missing concepts detected
→ Weakness memory updated
→ Practice plan regenerated
```

---

### Workflow Trace Polish

Final workflow trace:

```text
Created Job Mission
Loaded Candidate Profile
Extracted 6 Requirements
Matched Candidate Evidence
Calculated Evidence Fit Score: 77/100
Calculated Interview Risk Score: 77/100
Generated Prioritized Interview Battle Plan
Mock Answer Submitted
Mock Answer Evaluated
Weakness Memory Updated
Practice Plan Updated
```

Final workflow event count:

```text
workflow_events: 11
```

---

### State Inspector Final Counts

Final expected State Inspector:

```text
job_requirements: 6
evidence_matches: 6
risk_factors: 6
battle_plan_items: 5
mock_answers: 1
workflow_events: 11
latest_attempt_events: 4
weakness_memory: 3
practice_plan_items: 3
mission_snapshots: 1
```

---

### Lemma Sync Behavior

Final synced tables:

```text
candidate_profiles
job_missions
job_requirements
evidence_matches
risk_factors
battle_plan_items
weakness_memory
practice_plan_items
```

Final deferred frontend sync tables:

```text
workflow_events
mission_snapshots
mock_answers
```

Reason:

```text
workflow_events, mission_snapshots, and mock_answers remain visible in app state and State Inspector,
but are deferred from frontend sync for hosted stability.
```

Final sync behavior:

```text
Schema-safe mission records are synced to Lemma.
Rich app-state artifacts remain visible in the UI and are deferred from frontend sync.
```

---

### V2.6 Final Submission State

Final proof points:

```text
Clean Backend/Docker mission
6 extracted requirements
Evidence Fit 77/100
Interview Risk High / 77
Docker evidence Strong but explanation risk High
Mock answer evaluated through Lemma Function
Weak / 42 / High risk result
Weakness memory updated
Practice plan updated
Workflow Trace proves end-to-end execution
State Inspector proves generated artifacts
Guarded Lemma sync writes schema-safe mission records
```

Known limitations:

```text
Requirement extraction is deterministic, not LLM-based.
Candidate evidence matching is deterministic/rule-based.
Candidate evidence library is seeded/static.
Mission history is local-first.
Frontend sync uses local registry idempotency.
workflow_events are deferred from frontend sync.
mission_snapshots are deferred from frontend sync.
mock_answers are deferred from frontend sync.
Native Lemma workflow graph execution is deferred because the native function path provides enough proof for the demo.
```

Submission decision:

```text
Stop building.
Record this version.
Sync once.
Update README.
Commit, tag, and submit.
```

---

## Future Roadmap

These items are intentionally deferred until after submission.

```text
V2.7 — Resume/Profile Ingestion
V2.8 — Adaptive Practice Engine Expansion
V2.9 — Readiness Analytics
V2.10 — Production Polish
```

Potential future enhancements:

```text
Server-side/native Lemma read path for mission history
True server-side upsert
Resume/profile ingestion
Dynamic role/company inference
LLM-based requirement extraction
LLM-assisted candidate evidence matching
Dynamic mock questions from extracted requirements
Dynamic risk areas from extracted requirements
Native Lemma workflow graph execution
Cloud-side dashboard listing
Multiple candidate profiles
Analytics and readiness trends
```

---

## Final Submission Version

```text
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Final submission positioning:

```text
HirePilot AI is a Lemma-powered Job Mission workflow that proves a candidate can be a strong resume/project fit but still have hidden interview-readiness risk.
```

Final thesis:

```text
Evidence Fit ≠ Interview Readiness
```

Final demo:

```text
Backend/Docker Job Mission
Native Lemma Function evaluation
Weak Docker answer
Weakness memory update
Practice plan update
Workflow trace
State Inspector
Guarded Lemma sync
```
