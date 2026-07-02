# HirePilot AI — Submission Notes

## Problem Statement

Students and early-career candidates often apply to jobs based on surface-level resume or project matches.

They may have relevant projects, but they do not always know whether they can clearly explain those projects in an interview.

Most tools answer:

```text
Does this resume match the job?
```

HirePilot AI answers:

```text
Can this candidate defend the evidence in an interview?
```

The core problem:

```text
Evidence Fit and Interview Readiness are different signals.
```

A candidate may have strong project evidence for a requirement, but still carry interview risk if they cannot explain that evidence clearly under pressure.

---

## Product Summary

HirePilot AI is a Lemma-powered Job Mission workflow for technical interview readiness.

The product lets a user:

```text
paste a job description
extract structured job requirements
review and edit requirements
match candidate evidence
create a Job Mission
see Evidence Fit
see Interview Risk
submit a mock answer
evaluate the answer through a native Lemma function path
get weakness feedback
update weakness memory
regenerate a practice plan
track missions in a dashboard
sync schema-safe mission artifacts to Lemma
```

The product is built around one work object:

```text
Job Mission
```

A Job Mission stores the candidate’s preparation state for one role.

The final demo is focused on a Backend/Docker technical interview scenario.

---

## Core Thesis

```text
Evidence Fit ≠ Interview Readiness
```

In the final demo, the candidate has strong Docker Compose project evidence, but the weak mock answer exposes high interview risk around:

```text
internal Docker networking
service discovery by service name
database service hostnames
localhost vs container hostnames
startup dependencies and health checks
```

This proves that having project evidence does not automatically mean the candidate is interview-ready.

---

## Current Stable Version

```text
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Completed milestones:

```text
Version 1 / Phase 5 — Hosted Lemma MVP
V2.1 — Idempotent Lemma Sync
V2.2 — Expanded Data Model
V2.3 — Mission History Dashboard
V2.4 — Live Job Description Extraction
V2.5 — Candidate Evidence Matching
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

---

## Final Demo Snapshot

The final submission demo focuses on a Backend/Docker Job Mission.

```text
Role: Backend Developer
Company: Acme AI
Extracted requirements: 6
Evidence Fit: 77/100
Interview Risk: High / 77
Execution after mock answer: Lemma Function
Mock answer result: Weak / 42 / High risk
Workflow events: 11
Latest attempt events: 4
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

Final weak mock answer:

```text
Docker Compose helps run backend, frontend, and database together.
```

Final mock-answer result:

```text
Weak
Score: 42/100
Risk: High
Risk Score: 78/100
```

---

## Hosted App

Hosted Lemma app:

```text
https://hirepilot-ai.apps.lemma.work
```

Note:

```text
Access may require being added to the Lemma pod.
```

---

## GitHub Repo

GitHub repository:

```text
https://github.com/VarshithRed-dy/HirePilot-AI
```

Before final submission, confirm:

```text
README renders correctly
docs folder is visible
no .env.local file is committed
no node_modules folder is committed
no dist folder is committed
no backups are committed
no pod ID or secret values are exposed in README/docs
```

---

## Demo Video

Demo video link:

```text
<ADD_DEMO_VIDEO_LINK_HERE>
```

Recommended demo length:

```text
3 to 4 minutes
```

Recommended demo flow:

```text
Open hosted app
Create Backend/Docker Job Mission
Extract 6 requirements
Review requirements
Match candidate evidence
Show Docker evidence as Strong but interview risk as High
Create Job Mission
Show Evidence Fit: 77/100
Show Interview Risk: High / 77
Show Execution: Not Evaluated Yet before answer
Show Native Lemma Function: CLI Verified
Submit weak Docker answer once
Show Execution: Lemma Function
Show Weak / 42 / High risk
Show missing Docker concepts
Show weakness memory update
Show updated practice plan
Show workflow trace with 11 events
Show State Inspector counts
Sync schema-safe artifacts to Lemma
Return to dashboard
```

---

## Judge Access

Before submission, add judge/organizer email access to the Lemma pod.

Known organizer email:

```text
ayush@gappy.ai
```

After granting access, verify:

```text
Hosted app link opens for a permitted pod member.
```

---

## Lemma Usage

HirePilot AI uses Lemma for:

```text
hosted app deployment
pod-based app access
table schemas
structured record sync
mission artifact persistence
expanded readiness artifact modeling
native Lemma function for mock-answer evaluation
guarded frontend execution adapter
CLI proof of native function execution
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

Expanded tables:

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

The native function evaluates the Docker mock answer and returns:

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

Expected hosted behavior before mock-answer submission:

```text
Execution: Not Evaluated Yet
Function attempted: No
Workflow attempted: No
Latest Attempt Mode: Enabled
```

Expected hosted behavior after submitting the weak Docker answer:

```text
Execution: Lemma Function
Attempt #1
Function attempted: Yes
Workflow attempted: No
Latest Attempt Mode: Enabled
Mock answer result: Weak / 42 / High risk
```

If the native function path is unavailable due to browser auth, SDK runtime, CORS, or workflow constraints, the app uses local deterministic fallback. This fallback is intentional and keeps the demo stable.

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
workflow_events: 11
latest_attempt_events: 4
```

This keeps the demo clean and makes the workflow trace easier to understand.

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

The following artifacts are generated in app state and shown in the UI and State Inspector, but are deferred from frontend cloud sync for hosted stability:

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

## Final State Inspector Target

Target clean State Inspector after one weak mock-answer attempt:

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

## Workflow Trace Target

Expected workflow trace:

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

## Final Submission Checklist

```text
✅ Hosted app works
✅ GitHub repo pushed
✅ README updated
✅ docs folder updated
✅ Demo video recorded
✅ Pod access granted to organizer email
✅ No .env.local committed
✅ No node_modules committed
✅ No dist committed
✅ No backups committed
✅ No pod ID exposed in README/docs
✅ V2.6 submission-ready tag created
```

---

## Final Submission Positioning

HirePilot AI is a Lemma-powered Job Mission workflow that proves a candidate can be a strong project fit but still have hidden interview-readiness risk.

It uses structured mission state, deterministic scoring, candidate evidence matching, native Lemma function evaluation, weakness memory, adaptive practice planning, workflow trace, State Inspector, and guarded Lemma sync to make interview preparation actionable.
