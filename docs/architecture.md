# HirePilot AI — Architecture

## Product Architecture

HirePilot AI is a Lemma-hosted, local-first Job Mission workflow app for job-readiness and interview-preparation risk analysis.

The product is built around one main work object:

```text
Job Mission
```

A Job Mission represents a candidate preparing for one specific role at one specific company.

Each mission contains:

```text
Candidate profile
Job description
Extracted job requirements
Evidence matches
Evidence Fit score
Interview Risk score
Risk factors
Battle plan
Mock answers
Weakness memory
Practice plan
Workflow trace
Sync metadata
```

The core product insight is:

```text
Evidence Fit is not the same as Interview Readiness.
```

A candidate may have strong project evidence for a requirement, but still have high interview risk if they cannot explain that project clearly.

---

## High-Level System

```text
React / Vite App
    ↓
Job Mission Workflow Logic
    ↓
Local State + Mission History
    ↓
Lemma Hosted App + Lemma Tables
```

Main layers:

```text
UI Layer
React, Mantine, React Router

Workflow Layer
generateJobMission()
evaluateMockAnswer()
syncMissionToLemma()

Scoring Layer
Evidence Fit scoring
Interview Risk scoring
Requirement extraction
Artifact materialization

State Layer
localStorage mission state
localStorage mission history
localStorage sync registry

Lemma Layer
Hosted app
AuthGuard in hosted mode
Table schemas
Bulk record sync
```

---

## Data Flow

### 1. Create Mission Flow

```text
User pastes job description
→ HirePilot extracts structured requirements
→ User reviews/edits requirements
→ User creates Job Mission
→ Mission state is generated
→ Evidence Fit is calculated
→ Interview Risk is calculated
→ Battle plan is generated
→ Mission is saved to local history
```

### 2. Mock Answer Flow

```text
User submits mock answer
→ Answer is evaluated
→ Missing concepts are identified
→ Weakness memory is updated
→ Practice plan is regenerated
→ Mission status changes
→ Mission history is updated
```

### 3. Dashboard Flow

```text
Mission state
→ saveMissionToHistory()
→ buildMissionSummary()
→ save full mission in hirepilot.missions.v3
→ save dashboard summary in hirepilot.missionIndex.v3
→ Dashboard renders local mission history
```

### 4. Lemma Sync Flow

```text
Mission state
→ build core records
→ build expanded artifact records
→ use V2.1 idempotent sync registry
→ create/update/skip records
→ save sync summary
→ update dashboard sync status
```

---

## Local-First Design

HirePilot AI is intentionally local-first in the frontend.

Reason:

```text
The hosted frontend Lemma SDK does not expose a reliable records.list API for listing all cloud records from the browser.
```

Because of that, the dashboard does not attempt to read all missions directly from Lemma Cloud.

Instead, the app uses:

```text
localStorage mission history
localStorage mission index
localStorage sync registry
Lemma hosted sync for durable artifacts
```

Important localStorage keys:

```text
hirepilot.missions.v3
hirepilot.missionIndex.v3
hirepilot.lemmaSyncRegistry.v2
```

Purpose:

```text
hirepilot.missions.v3
Stores full mission objects by mission ID.

hirepilot.missionIndex.v3
Stores lightweight dashboard summaries.

hirepilot.lemmaSyncRegistry.v2
Stores external ID to Lemma record tracking to prevent duplicate creates.
```

---

## Lemma Tables

### Core Tables

```text
candidate_profiles
job_missions
job_requirements
evidence_matches
mock_answers
workflow_events
```

### Expanded V2.2 Tables

```text
risk_factors
battle_plan_items
weakness_memory
practice_plan_items
mission_snapshots
```

### Current Frontend Sync Tables

The frontend sync writes stable mission artifacts to:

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

### Deferred Tables

The following tables are generated in app state but deferred from frontend cloud sync:

```text
workflow_events
mission_snapshots
```

Reason:

```text
workflow_events previously caused hosted frontend bulk timeout/503 risk.
mission_snapshots had hosted schema mismatch risk during V2.4 testing.
```

Both are still visible in the app state and State Inspector.

---

## Frontend Sync Design

V2.1 introduced idempotent sync using a local registry.

Goal:

```text
First sync creates records.
Repeated sync does not create duplicate records.
```

Expected repeated sync behavior:

```text
Created: 0
Updated: 0 or more
Skipped: many
```

The registry is based on stable external IDs.

Examples:

```text
external_profile_id
external_mission_id
external_requirement_id
external_evidence_id
external_mock_answer_id
external_risk_factor_id
external_battle_plan_item_id
external_weakness_id
external_practice_item_id
```

The frontend sync does not claim full server-side upsert.

Current limitation:

```text
Idempotency works for the same browser, same mission, and same local registry.
```

Future improvement:

```text
Move sync and lookup to a native Lemma workflow/function path for true server-side upsert.
```

---

## Requirement Extraction

V2.4 added live Job Description extraction.

Current approach:

```text
Deterministic local extraction
Keyword/rule based matching
Human review/edit before mission creation
Seeded fallback if extraction is weak
```

This was chosen for stability before hackathon submission.

V2.4 extracts:

```text
Requirement title
Description/source snippet
Importance
Category
Keywords
Interview probe
Extraction confidence
```

---

## Evidence Fit and Interview Risk

Evidence Fit measures:

```text
How strongly candidate evidence maps to job requirements.
```

Interview Risk measures:

```text
How likely the candidate is to struggle explaining that evidence in an interview.
```

Example:

```text
Docker Compose evidence can be Strong.
But Interview Risk can still be High if the candidate cannot explain internal Docker networking, service discovery, and localhost vs service names.
```

---

## Known Deferred Tables

### workflow_events

Current status:

```text
Generated locally
Shown in workflow trace
Counted in State Inspector
Deferred from frontend sync
```

Reason:

```text
Hosted frontend bulk writes previously caused timeout/503 risk.
```

### mission_snapshots

Current status:

```text
Generated locally
Counted in State Inspector
Deferred from frontend sync
```

Reason:

```text
Hosted schema mismatch risk caused 400 Bad Request during V2.4 testing.
```

Future fix:

```text
Write workflow_events and mission_snapshots through native Lemma workflow/function execution.
```

---

## Current Stable Version

```text
V2.4 — Live Job Description Extraction
```

Completed version chain:

```text
Version 1 / Phase 5 — Hosted Lemma MVP
V2.1 — Idempotent Lemma Sync
V2.2 — Expanded Data Model
V2.3 — Mission History Dashboard
V2.4 — Live Job Description Extraction
```

Next planned version:

```text
V2.5 — Candidate Evidence Matching
```
