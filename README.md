# HirePilot AI

HirePilot AI is a Lemma-powered Job Mission workflow for job-readiness, interview-risk detection, adaptive practice, and persistent career-prep tracking.

The core product insight is:

> Evidence Fit is not the same as Interview Readiness.

A candidate may have strong project evidence for a job requirement but still fail the interview if they cannot explain that evidence clearly under pressure. HirePilot AI separates those two signals.

---

## Live App

Hosted Lemma app:

```text
https://hirepilot-ai.apps.lemma.work
```

Access may require being added to the Lemma pod.

---

## Problem Statement

Students and early-career candidates often apply to jobs based on surface-level resume matches. They may have relevant projects, but they do not know which requirements they can actually defend in an interview.

Most tools answer:

```text
Does this resume match the job?
```

HirePilot AI answers:

```text
Can this candidate explain the evidence well enough to pass the interview?
```

---

## What the Product Does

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
→ Update Weakness Memory
→ Regenerate Practice Plan
→ Track Mission in Dashboard
→ Sync Mission Artifacts to Lemma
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

A candidate may have Docker Compose listed in a project, so Evidence Fit is strong. But if the candidate cannot explain internal Docker networking, service discovery, or why localhost fails inside a container, Interview Risk remains high.

This creates the main HirePilot AI insight:

```text
Evidence Fit ≠ Interview Readiness
```

---

## Current Version

Current version:

```text
V2.5 — Candidate Evidence Matching
```

V2.5 is functionally implemented with one known UI/state cleanup limitation documented below.

Completed milestones:

```text
Version 1 — Hosted Lemma MVP
V2.1 — Idempotent Lemma Sync
V2.2 — Expanded Data Model
V2.3 — Mission History Dashboard
V2.4 — Live Job Description Extraction
V2.5 — Candidate Evidence Matching
```

---

## Current Capabilities

```text
✅ Hosted Lemma app
✅ Lemma auth in hosted mode
✅ Local development fallback
✅ Job Mission workflow
✅ Live job description extraction
✅ Requirement review/edit flow
✅ Candidate evidence library
✅ Deterministic candidate evidence matching
✅ Evidence match review/edit flow
✅ Evidence Fit scoring
✅ Interview Risk scoring
✅ Mock answer evaluation
✅ Weakness memory update
✅ Adaptive practice plan
✅ Mission history dashboard
✅ Lemma table schemas
✅ Idempotent sync registry
✅ Expanded artifact materialization
```

---

## V2.5 Candidate Evidence Matching

V2.5 replaces the earlier placeholder evidence mapping with deterministic Candidate Evidence Matching.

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
Mock answer records
Expanded readiness artifacts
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

Frontend sync currently writes the stable core and expanded artifact tables. `workflow_events` and `mission_snapshots` are generated in app state but deferred from frontend sync for hosted stability.

---

## Sync Behavior

Synced tables:

```text
candidate_profiles
job_missions
job_requirements
evidence_matches
mock_answers
risk_factors
battle_plan_items
weakness_memory
practice_plan_items
```

Deferred tables:

```text
workflow_events
mission_snapshots
```

Reasons:

```text
workflow_events are deferred from frontend sync to avoid hosted bulk endpoint timeout risk.
mission_snapshots are deferred from frontend sync to avoid hosted schema mismatch risk.
```

The app still generates these artifacts locally and shows them in the State Inspector.

---

## Tech Stack

```text
React
Vite
Mantine UI
React Router
Lemma SDK
Lemma CLI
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

Environment variables should be stored locally in `.env.local`. Do not commit `.env.local`.

---

## Hosted Build

Use environment variables at build time.

Example shape:

```bash
VITE_ENABLE_LEMMA_AUTH=true \
VITE_ENABLE_UPSERT_SYNC=true \
VITE_ENABLE_LIVE_JOB_EXTRACTION=true \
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
  -y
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
10. Show Evidence Fit
11. Show Interview Risk
12. Submit weak Docker Compose answer once
13. Show weakness memory update
14. Show updated practice plan
15. Open dashboard
16. Sync to Lemma
17. Repeat sync and show Created: 0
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
Do not repeatedly submit the mock answer during recording
```

Repeated mock-answer submissions currently append repeated workflow trace events in the UI. This is documented as a known limitation below.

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
Native Lemma workflows are planned for a later version.
```

Known V2.5 UI/state cleanup limitation:

```text
Repeated mock-answer submissions currently append another mock-answer workflow block to the UI workflow trace.
```

Observed after repeated testing:

```text
mock_answers: 3
workflow_events: 19
```

Desired clean demo behavior:

```text
mock_answers: 1
workflow_events: about 11
```

Workaround before final demo:

```text
Reset Demo State
Clear mission history if needed
Create one new mission
Submit the mock answer once
Do not repeatedly submit the mock answer during recording
```

This is a UI/state cleanup limitation and does not block the core V2.5 Candidate Evidence Matching flow.

---

## Future Roadmap

```text
V2.6 — Native Lemma Workflow / Function Path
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
Hosted app available through Lemma
```
