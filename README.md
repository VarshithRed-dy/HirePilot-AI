# HirePilot AI

HirePilot AI is a Lemma-powered Job Mission workflow for job-readiness, interview-risk detection, adaptive practice, and persistent career-prep tracking.

The core product insight is:

> Evidence Fit is not the same as Interview Readiness.

A candidate may have strong project evidence for a job requirement but still carry interview risk if they cannot explain that evidence clearly under pressure. HirePilot AI separates those two signals.

---

## Live App

Hosted Lemma app:

```text
https://hirepilot-ai.apps.lemma.work
```

Access may require being added to the Lemma pod.

---

## Current Version

```text
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

V2.6 confirms the native Lemma function path for deterministic mock-answer evaluation and stabilizes repeated mock-answer submissions through Latest Attempt Mode.

Completed milestones:

```text
Version 1 — Hosted Lemma MVP
V2.1 — Idempotent Lemma Sync
V2.2 — Expanded Data Model
V2.3 — Mission History Dashboard
V2.4 — Live Job Description Extraction
V2.5 — Candidate Evidence Matching
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

---

## Problem Statement

Students and early-career candidates often apply to jobs based on surface-level resume or project matches. They may have relevant projects, but they do not know which requirements they can actually defend in an interview.

Most tools answer:

```text
Does this resume match the job?
```

HirePilot AI answers:

```text
Can this candidate explain the evidence well enough to pass the interview?
```

---

## Product Overview

HirePilot AI turns a job description into a persistent Job Mission.

The current workflow is:

```text
Paste Job Description
→ Extract Requirements
→ Review/Edit Requirements
→ Match Candidate Evidence
→ Review/Edit Evidence Matches
→ Create Job Mission
→ Calculate Evidence Fit
→ Calculate Interview Risk
→ Submit Mock Answer
→ Evaluate Answer through V2.6 execution path
→ Update Weakness Memory
→ Regenerate Practice Plan
→ Track Mission in Dashboard
→ Sync Schema-Safe Mission Artifacts to Lemma
```

---

## Key Differentiator

HirePilot AI separates:

```text
Evidence Fit
```

from:

```text
Interview Readiness Risk
```

Example:

A candidate may have Docker Compose evidence in a project, so Evidence Fit is strong. But if the candidate cannot explain internal Docker networking, service discovery, database hostnames, localhost behavior inside containers, or startup dependencies, Interview Risk remains high.

This creates the main HirePilot AI insight:

```text
Evidence Fit ≠ Interview Readiness
```

---

## Current Capabilities

```text
✅ Hosted Lemma app
✅ Local development fallback
✅ Job Mission workflow
✅ Live job description extraction
✅ Requirement review/edit flow
✅ Candidate evidence library
✅ Deterministic candidate evidence matching
✅ Evidence match review/edit flow
✅ Evidence Fit scoring
✅ Interview Risk scoring
✅ Native Lemma function for mock-answer evaluation
✅ Hosted Lemma Function execution path
✅ CLI-verified weak/strong answer scoring
✅ Guarded execution adapter
✅ Local deterministic fallback for demo stability
✅ Latest Attempt Mode
✅ Mock answer feedback
✅ Weakness memory update
✅ Adaptive practice plan
✅ Mission history dashboard
✅ Lemma table schemas
✅ Idempotent sync registry
✅ Expanded artifact materialization
✅ Workflow trace
✅ State Inspector
```

---

## V2.6 — Native Lemma Function Path + Latest Attempt Mode

V2.6 adds a native Lemma function for deterministic mock-answer evaluation.

The deployed Lemma function:

```text
hirepilot_evaluate_mock_answer
```

evaluates a candidate’s answer to a Docker Compose interview question and returns:

```text
score
verdict
risk level
risk score
missing concepts
covered concepts
weakness tags
practice recommendations
```

The native Lemma function path was validated through Lemma CLI and is also surfaced in the hosted product through the V2.6 execution path.

The frontend uses a guarded execution adapter. If browser auth, SDK runtime, CORS, or workflow constraints prevent direct native execution, HirePilot falls back to the local deterministic evaluator so the demo remains stable.

---

## Native Lemma Function Proof

The function `hirepilot_evaluate_mock_answer` was validated through Lemma CLI using direct top-level payloads.

| Test Case            | Result                   |
| -------------------- | ------------------------ |
| Weak Docker answer   | `Weak / 42 / High risk`  |
| Strong Docker answer | `Strong / 88 / Low risk` |

The weak answer missed key Docker Compose concepts such as:

```text
internal Docker networking
service discovery by service name
database hostname
localhost vs container hostname
startup dependency handling
```

The strong answer covered:

```text
internal network behavior
service-name communication
db / PostgreSQL hostname usage
localhost behavior inside containers
health checks
startup dependencies
```

---

## Hosted App Execution Strategy

The hosted frontend uses a guarded execution adapter.

Expected final hosted behavior:

```text
Execution: Lemma Function
Attempt #1
Function attempted: Yes
Workflow attempted: No
Latest Attempt Mode: Enabled
```

If the native function path is unavailable due to browser auth, CORS, SDK runtime, or workflow constraints, the app uses local deterministic fallback. This fallback is intentional and keeps the demo stable.

The native function proof remains visible through:

```text
Native Lemma Function: CLI Verified
Weak Docker Answer → Weak / 42 / High risk
Strong Docker Answer → Strong / 88 / Low risk
```

---

## Latest Attempt Mode

V2.6 adds Latest Attempt Mode.

Repeated mock-answer submissions update the current mission with the latest attempt id, attempt number, execution path, feedback, weakness memory, and practice plan instead of creating noisy duplicate attempt history.

Expected clean state:

```text
mock_answers: 1
workflow_events: about 11
latest_attempt_events: 4
```

This keeps the demo clean and makes the workflow trace easier to understand.

---

## V2.5 — Candidate Evidence Matching

V2.5 replaced the earlier placeholder evidence mapping with deterministic Candidate Evidence Matching.

After requirements are extracted from a pasted job description, HirePilot compares each requirement against a structured candidate evidence library and generates reviewable evidence matches.

Each evidence match includes:

```text
Evidence verdict
Confidence score
Evidence title
Evidence summary
Matched keywords
Risk level
Risk reason
Source label
```

The user can review and override evidence matches before creating the Job Mission.

This makes the product stronger because it evaluates both sides:

```text
Job Requirements
+
Candidate Evidence
=
Evidence Fit + Interview Risk
```

---

## Candidate Evidence Library

The candidate evidence library currently includes structured project/evidence items such as:

```text
Inventory and Finance API projects
PostgreSQL / SQLAlchemy persistence layer
Inventory System Docker Compose deployment
C++ concurrent key-value store
Project testing and validation workflow
React frontend application work
Cloud deployment evidence gap
```

Each item includes:

```text
Title
Summary
Skills
Categories
Strength
Interview risk tags
```

---

## Lemma Usage

HirePilot AI uses Lemma for:

```text
Hosted app deployment
Pod-based app access
Structured table schemas
Record sync for mission artifacts
Candidate profile records
Job mission records
Job requirement records
Evidence match records
Expanded readiness artifacts
Native Lemma function for mock-answer evaluation
Function CLI execution proof
Guarded execution adapter
```

Core Lemma tables:

```text
candidate_profiles
job_missions
job_requirements
evidence_matches
mock_answers
workflow_events
```

Expanded V2.2 tables:

```text
risk_factors
battle_plan_items
weakness_memory
practice_plan_items
mission_snapshots
```

V2.6 native Lemma function:

```text
hirepilot_evaluate_mock_answer
```

The app uses a guarded sync path for hosted stability. Rich local workflow/debug artifacts remain visible in the UI and State Inspector even when deferred from frontend cloud sync.

---

## Lemma Sync Behavior

HirePilot AI uses a guarded frontend sync path for hosted stability.

### Synced Tables

The frontend sync path writes schema-safe mission artifacts to Lemma tables:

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

### Deferred Tables

The following artifacts are generated in app state and shown in the State Inspector, but are deferred from frontend cloud sync for hosted stability:

```text
workflow_events
mission_snapshots
mock_answers
```

### Why Some Tables Are Deferred

```text
workflow_events are deferred from frontend sync to avoid hosted bulk endpoint timeout risk.

mission_snapshots are deferred from frontend sync to avoid hosted schema mismatch risk.

mock_answers are deferred because V2.6 Latest Attempt Mode stores richer evaluation details than the current hosted mock_answers table schema accepts.
```

The app still preserves these artifacts in:

```text
local mission state
mission history
State Inspector
Workflow Trace
Mock Answer Feedback
Weakness Memory
Practice Plan
Latest Attempt Debug
```

### Sync Summary

The stable frontend sync focuses on durable, schema-safe mission artifacts while keeping richer workflow/debug artifacts local-first for demo reliability.

---

## Tech Stack

```text
React
Vite
Mantine UI
React Router
Lemma SDK
Lemma CLI
Lemma hosted app deployment
Lemma pod table schemas
Native Lemma function
localStorage fallback
JavaScript deterministic scoring, extraction, and evidence matching
```

---

## Local Setup

From the app folder:

```bash
cd app
npm install
npm run dev
```

Build:

```bash
npm run build
```

Environment variables should be stored locally in `.env.local`.

Do not commit `.env.local`.

Recommended local development flags:

```text
VITE_ENABLE_LEMMA_AUTH=false
VITE_ENABLE_UPSERT_SYNC=false
VITE_ENABLE_LIVE_JOB_EXTRACTION=true
VITE_ENABLE_LIVE_CANDIDATE_EVIDENCE_MATCHING=true
VITE_ENABLE_LATEST_ATTEMPT_MODE=true
VITE_ENABLE_NATIVE_LEMMA_FUNCTION_PATH=false
VITE_ENABLE_NATIVE_LEMMA_WORKFLOW_PATH=false
```

Localhost browser calls to Lemma Cloud may be blocked by CORS, so local development uses fallback paths.

---

## Hosted Build

Use environment variables at build time.

Recommended stable hosted build shape:

```bash
VITE_ENABLE_LEMMA_AUTH=false \
VITE_ENABLE_UPSERT_SYNC=true \
VITE_ENABLE_LIVE_JOB_EXTRACTION=true \
VITE_ENABLE_LIVE_CANDIDATE_EVIDENCE_MATCHING=true \
VITE_ENABLE_LATEST_ATTEMPT_MODE=true \
VITE_ENABLE_NATIVE_LEMMA_FUNCTION_PATH=true \
VITE_ENABLE_NATIVE_LEMMA_WORKFLOW_PATH=false \
VITE_LEMMA_POD_ID=$LEMMA_POD_ID \
VITE_LEMMA_API_URL=https://api.lemma.work \
VITE_LEMMA_AUTH_URL=https://lemma.work/auth \
npm run build
```

Do not hardcode the pod ID in documentation.

Deploy from the app folder:

```bash
lemma app deploy hirepilot-ai . \
  --pod "$LEMMA_POD_ID" \
  --dist-dir dist \
  -y
```

---

## Native Lemma Function Test Commands

Weak direct test:

```bash
lemma function run hirepilot_evaluate_mock_answer \
  --pod "$LEMMA_POD_ID" \
  --file ./pod/payloads/hirepilot-evaluate-answer-test-payload-direct.json \
  --full
```

Strong direct test:

```bash
lemma function run hirepilot_evaluate_mock_answer \
  --pod "$LEMMA_POD_ID" \
  --file ./pod/payloads/hirepilot-evaluate-answer-strong-test-payload-direct.json \
  --full
```

Expected proof:

```text
Weak direct payload → COMPLETED / Weak / 42 / High
Strong direct payload → COMPLETED / Strong / 88 / Low
```

---

## Demo Flow

Recommended demo:

```text
1. Open hosted app
2. Paste a backend developer job description
3. Extract requirements
4. Review/edit requirements
5. Match candidate evidence
6. Review/edit evidence matches
7. Create Job Mission
8. Show Requirement Source: Live Job Description
9. Show Evidence Source: Candidate Evidence Matching
10. Show Native Lemma Function: CLI Verified
11. Show Evidence Fit
12. Show Interview Risk
13. Submit weak Docker Compose answer once
14. Show Execution: Lemma Function
15. Show weakness memory update
16. Show updated practice plan
17. Show Latest Attempt Mode
18. Show Workflow Trace
19. Show State Inspector
20. Open dashboard
21. Sync to Lemma
22. Repeat sync and show no duplicate creates
```

Weak mock answer:

```text
Docker Compose helps run backend, frontend, and database together.
```

Expected feedback:

```text
Missing internal Docker network
Missing service discovery by service name
Missing database hostname explanation
Missing localhost vs container hostname explanation
Missing health checks/startup dependency
```

---

## Demo Recording Notes

For the cleanest final demo:

```text
Reset Demo State
Clear mission history if needed
Create one fresh Job Mission
Submit the mock answer once
Show Latest Attempt Mode
Show Native Lemma Function: CLI Verified
Show Execution: Lemma Function
Show sync result
```

Target clean State Inspector:

```text
job_requirements: 8
evidence_matches: 8
risk_factors: 8
battle_plan_items: 5
mock_answers: 1
workflow_events: about 11
latest_attempt_events: 4
weakness_memory: 3
practice_plan_items: 3 to 5
mission_snapshots: 1
```

---

## Known Limitations

```text
Requirement extraction is deterministic, not LLM-based.
Candidate evidence matching is deterministic/rule-based, not LLM-based.
Candidate evidence library is currently seeded/static.
Mission history is local-first.
Frontend sync uses local registry idempotency.
workflow_events are deferred from frontend sync.
mission_snapshots are deferred from frontend sync.
mock_answers are deferred from frontend sync.
Native Lemma workflow graph execution is deferred because the native function path already provides enough proof for the demo.
```

These limitations do not block the final demo because the product flow remains stable and the native Lemma function path is verified.

---

## Future Roadmap

```text
V2.7 — Resume/Profile Ingestion
V2.8 — Adaptive Practice Engine Expansion
V2.9 — Readiness Analytics
V2.10 — Production Polish
```

---

## Submission Notes

This project is built for the Ship to Get Hired — Gappy AI Hackathon powered by Lemma SDK.

Primary submission assets:

```text
Hosted Lemma app link
GitHub repository link
Short demo video
README and docs
```

Recommended final demo state:

```text
Clean mission history
One fresh mission
One mock-answer submission
Evidence Source shown as Candidate Evidence Matching
Requirement Source shown as Live Job Description
Native Lemma Function shown as CLI Verified
Execution shown as Lemma Function
Hosted app available through Lemma
Schema-safe sync completed
```

---

## Final Submission Positioning

HirePilot AI is a Lemma-powered Job Mission workflow that proves a candidate can be a strong resume/project fit but still have hidden interview-readiness risk.

It uses structured mission state, deterministic scoring, candidate evidence matching, native Lemma function evaluation proof, weakness memory, adaptive practice planning, workflow trace, State Inspector, and guarded Lemma sync to make interview preparation actionable.
