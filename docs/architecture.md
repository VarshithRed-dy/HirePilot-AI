# HirePilot AI — Architecture

## Product Architecture

HirePilot AI is a Lemma-hosted, local-first Job Mission workflow app for technical interview-readiness and job-preparation risk analysis.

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
Candidate evidence matches
Evidence Fit score
Interview Risk score
Risk factors
Battle plan
Mock answer evaluation
Weakness memory
Practice plan
Workflow trace
State inspector artifacts
Lemma sync metadata
```

The core product insight is:

```text
Evidence Fit is not the same as Interview Readiness.
```

A candidate may have strong project evidence for a job requirement but still carry high interview risk if they cannot explain that project clearly under interview pressure.

The final V2.6 demo focuses on a Backend/Docker Job Mission where the candidate has strong Docker Compose evidence, but the weak mock answer exposes gaps around Docker networking, service discovery, localhost vs container hostnames, database hostnames, and startup dependencies.

---

## Current Stable Version

```text
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Completed version chain:

```text
Version 1 / Phase 5 — Hosted Lemma MVP
V2.1 — Idempotent Lemma Sync
V2.2 — Expanded Data Model
V2.3 — Mission History Dashboard
V2.4 — Live Job Description Extraction
V2.5 — Candidate Evidence Matching
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Current final demo state:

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

---

## High-Level System

```text
React / Vite App
    ↓
Job Mission Workflow Logic
    ↓
Local State + Mission History
    ↓
Native Lemma Function Path
    ↓
Guarded Lemma Sync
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

Extraction and Matching Layer
Job description requirement extraction
Candidate evidence matching
Evidence Fit scoring
Interview Risk scoring
Battle plan generation

Execution Layer
Native Lemma function adapter
Local deterministic fallback
Latest Attempt Mode

State Layer
localStorage mission state
localStorage mission history
localStorage sync registry

Lemma Layer
Hosted app
Pod-based access
Table schemas
Bulk record sync
Native Lemma function
CLI-verified function execution
```

---

## Data Flow

### 1. Create Mission Flow

```text
User starts a new Job Mission
→ User uses/pastes Backend/Docker job description
→ HirePilot extracts structured requirements
→ Requirement review filter removes unsupported noisy requirements
→ User reviews/edits requirements
→ Candidate evidence is matched against requirements
→ User reviews/edits evidence matches
→ Job Mission is created
→ Evidence Fit is calculated
→ Interview Risk is calculated
→ Battle plan is generated
→ Mission state is saved locally
→ Dashboard summary is updated
```

Final V2.6 extracted Backend/Docker requirements:

```text
FastAPI / Python backend APIs — Must-have
SQL database design — Must-have
Docker / Docker Compose — Important
AWS / cloud deployment — Nice-to-have
CI/CD pipelines — Important
Automated testing — Important
```

The extractor intentionally avoids unsupported React or Kubernetes requirements unless the job description explicitly mentions frontend/UI/JavaScript/TypeScript or Kubernetes/k8s/cluster concepts.

---

### 2. Candidate Evidence Matching Flow

```text
Extracted requirements
→ Candidate evidence library
→ Deterministic evidence matcher
→ Requirement-to-evidence matches
→ Confidence score
→ Strong / Partial / Missing verdict
→ Interview risk reason
→ Evidence review step
```

Final V2.6 evidence matching behavior:

```text
Docker / Docker Compose → Strong evidence, High interview risk
AWS / cloud deployment → Missing evidence, High risk
CI/CD pipelines → Partial evidence
Automated testing → Partial evidence
FastAPI / Python backend APIs → Strong evidence
SQL database design → Strong evidence
```

This supports the main product thesis:

```text
A candidate can have strong evidence and still carry interview-readiness risk.
```

---

### 3. Mock Answer Flow

```text
User submits mock answer
→ Execution path is selected
→ Native Lemma function is attempted when enabled
→ Local deterministic fallback is available for stability
→ Answer is evaluated
→ Missing concepts are identified
→ Weakness memory is updated
→ Practice plan is regenerated
→ Workflow trace is updated
→ Mission history is updated
```

Final weak mock answer:

```text
Docker Compose helps run backend, frontend, and database together.
```

Final evaluation result:

```text
Verdict: Weak
Score: 42/100
Risk: High
Risk Score: 78/100
Clarity: 4/10
Technical: 4/10
Specificity: 3/10
```

Missing concepts:

```text
Internal Docker Network
Service Discovery by Service Name
Database Service Hostname
Localhost vs Container Hostname
Startup Dependencies and Health Checks
```

Updated practice plan:

```text
Explain Docker Compose service networking
Clarify localhost versus container hostnames
Discuss startup dependencies and health checks
```

---

### 4. Dashboard Flow

```text
Mission state
→ saveMissionToHistory()
→ buildMissionSummary()
→ save full mission in hirepilot.missions.v3
→ save dashboard summary in hirepilot.missionIndex.v3
→ Dashboard renders local mission history
```

The dashboard is local-first by design so the user can see mission progress immediately without requiring cloud list/read operations from the browser.

---

### 5. Lemma Sync Flow

```text
Mission state
→ Build core records
→ Build expanded artifact records
→ Exclude frontend-deferred tables
→ Use V2.1 idempotent sync registry
→ Create / update / skip records
→ Save sync summary
→ Update dashboard sync status
```

The frontend sync writes schema-safe mission artifacts to Lemma and intentionally defers rich app-state/debug artifacts that are better handled locally or through a future server-side/native workflow path.

---

## Local-First Design

HirePilot AI is intentionally local-first in the frontend.

Reason:

```text
The dashboard needs stable mission history even when browser-side cloud listing is limited or unavailable.
```

The app uses:

```text
localStorage mission history
localStorage mission index
localStorage sync registry
Lemma hosted sync for durable schema-safe artifacts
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
Stores external ID to Lemma record tracking to prevent duplicate creates in the same browser/session.
```

Important note:

```text
Clearing mission history removes local dashboard rows.
Clearing the sync registry removes the browser’s knowledge of prior Lemma record IDs and may cause new cloud rows on the next sync.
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

---

## Current Frontend Sync Tables

The frontend sync writes stable, schema-safe mission artifacts to:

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

These are the primary durable mission artifacts for the V2.6 hosted demo.

---

## Deferred Frontend Sync Tables

The following artifacts are generated in app state and shown in the UI, but are deferred from frontend cloud sync for hosted stability:

```text
workflow_events
mission_snapshots
mock_answers
```

Reasoning:

```text
workflow_events are deferred from frontend sync to avoid hosted bulk endpoint timeout risk.

mission_snapshots are deferred from frontend sync to avoid hosted schema mismatch risk.

mock_answers are deferred because V2.6 Latest Attempt Mode stores richer evaluation details than the current hosted mock_answers table schema accepts.
```

These artifacts are still preserved and visible in:

```text
Local mission state
Mission history
Mock Answer Feedback
Weakness Memory
Practice Plan
Workflow Trace
State Inspector
Latest Attempt Debug
```

Final V2.6 State Inspector target:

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

## Frontend Sync Design

V2.1 introduced idempotent sync using a local registry.

Goal:

```text
First sync creates records.
Repeated sync from the same browser/session avoids duplicate creates.
```

Expected repeated sync behavior:

```text
Created: 0 or minimal
Updated: 0 or more
Skipped: deferred or already-tracked records
```

The registry is based on stable external IDs.

Examples:

```text
external_profile_id
external_mission_id
external_requirement_id
external_evidence_id
external_risk_factor_id
external_battle_plan_item_id
external_weakness_id
external_practice_item_id
```

The frontend sync does not claim full server-side upsert.

Current limitation:

```text
Idempotency works best for the same browser, same mission, and same local registry.
```

Future improvement:

```text
Move sync lookup and upsert logic into a native Lemma function or workflow for true server-side idempotency.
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
Final review filter to remove unsupported noisy requirements
```

The extractor produces:

```text
Requirement title
Description/source snippet
Importance
Category
Keywords
Interview probe
Extraction confidence
```

Final V2.6 polish added guardrails:

```text
React/frontend requirements are kept only if the JD explicitly mentions React, frontend, UI, JavaScript, or TypeScript.

Kubernetes requirements are kept only if the JD explicitly mentions Kubernetes, k8s, cluster, pods, or related concepts.

Short keyword matching uses word boundaries so accidental substring matches do not create unsupported requirements.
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
But Interview Risk can still be High if the candidate cannot explain internal Docker networking, service discovery, database hostnames, localhost behavior inside containers, and startup dependencies.
```

Final V2.6 score example:

```text
Evidence Fit: 77/100
Interview Risk: High / 77
Docker evidence: Strong
Docker explanation risk: High
```

This demonstrates the main product insight:

```text
Evidence Fit ≠ Interview Readiness
```

---

## Native Lemma Function Path

V2.6 adds a native Lemma function for deterministic mock-answer evaluation.

Function name:

```text
hirepilot_evaluate_mock_answer
```

Function purpose:

```text
Evaluate a mock interview answer
Return score, verdict, risk level, missing concepts, covered concepts, weakness tags, and practice recommendations
```

The function was validated through Lemma CLI using direct top-level payloads.

Proof:

```text
Weak Docker answer → Weak / 42 / High risk
Strong Docker answer → Strong / 88 / Low risk
```

The hosted app uses a guarded execution adapter:

```text
Try native Lemma function path
→ Normalize result
→ Update mission state
→ If native path is unavailable, use local deterministic fallback
```

This keeps the demo stable while still proving native Lemma function execution.

---

## Execution State Model

V2.6 introduced a clear execution state model.

Before mock answer:

```text
Execution: Not Evaluated Yet
Function attempted: No
Workflow attempted: No
```

After native function success:

```text
Execution: Lemma Function
Attempt #1
Function attempted: Yes
Workflow attempted: No
```

After fallback:

```text
Execution: Local Fallback
Attempt #1
Function attempted: Yes or No depending on failure path
Workflow attempted: No
```

The UI uses a shared execution-mode utility so Mission Summary, Native Lemma Function proof card, V2.6 Execution Path panel, State Inspector, and debug text remain consistent.

---

## Latest Attempt Mode

V2.6 adds Latest Attempt Mode.

Goal:

```text
Keep mock-answer state clean and judge-readable.
```

Behavior:

```text
Only the latest mock answer is shown as the active attempt.
Previous mock-answer workflow events are replaced by the latest attempt events.
Weakness memory reflects the latest answer.
Practice plan reflects the latest answer.
Attempt number and execution path are shown only after a mock answer exists.
```

Expected clean state:

```text
mock_answers: 1
workflow_events: 11
latest_attempt_events: 4
```

---

## Workflow Trace

The app-level workflow trace shows the end-to-end Job Mission execution.

Final V2.6 trace:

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

The workflow trace is visible in the app and counted in the State Inspector.

Native Lemma workflow graph execution is deferred because the native Lemma function path already provides sufficient execution proof for the final demo.

---

## Known Deferred Areas

### Native Lemma Workflow Graph

Current status:

```text
Workflow metadata was explored.
Native workflow graph execution is deferred.
The app-level workflow trace remains the visible workflow surface.
```

Reason:

```text
The native Lemma function path provides the required execution proof for the demo.
Native workflow graph schema can be revisited after submission.
```

Future fix:

```text
Move multi-step evaluation and sync orchestration into a native Lemma workflow graph.
```

---

### Cloud-Side Mission Listing

Current status:

```text
Dashboard is local-first.
Mission history is stored in localStorage.
Schema-safe artifacts are synced to Lemma.
```

Reason:

```text
The hosted browser path is optimized for stable demo flow rather than cloud-side mission listing.
```

Future fix:

```text
Move dashboard listing to a native backend/workflow path or supported cloud read/list abstraction.
```

---

### Rich Artifact Sync

Current status:

```text
workflow_events, mission_snapshots, and mock_answers are visible in the UI but deferred from frontend sync.
```

Future fix:

```text
Write these rich artifacts through native Lemma function/workflow execution with schema-safe server-side payloads.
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
localStorage mission history
localStorage sync registry
JavaScript deterministic extraction, matching, scoring, and practice generation
```

---

## Local Development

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

Localhost browser calls to Lemma Cloud may be blocked by CORS, so local development uses guarded fallback paths.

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

Deploy from the app folder:

```bash
lemma app deploy hirepilot-ai . \
  --pod "$LEMMA_POD_ID" \
  --dist-dir dist \
  -y
```

Do not hardcode the pod ID in documentation.

---

## Final Demo Flow

Recommended final demo:

```text
1. Open the hosted Lemma app
2. Create a Backend/Docker Job Mission
3. Use the sample backend job description
4. Extract 6 requirements
5. Review the clean requirement set
6. Match candidate evidence
7. Show Docker evidence as Strong but interview risk as High
8. Create Job Mission
9. Show Evidence Fit: 77/100
10. Show Interview Risk: High / 77
11. Show Execution: Not Evaluated Yet before answering
12. Show Native Lemma Function: CLI Verified
13. Submit the weak Docker Compose answer once
14. Show Execution: Lemma Function
15. Show Weak / 42 / High risk
16. Show missing Docker concepts
17. Show Weakness Memory update
18. Show updated Practice Plan
19. Show Workflow Trace with 11 events
20. Show State Inspector counts
21. Sync schema-safe artifacts to Lemma
22. Return to Dashboard
```

Weak mock answer:

```text
Docker Compose helps run backend, frontend, and database together.
```

Expected feedback:

```text
Weak / 42 / High risk

Missing concepts:
Internal Docker Network
Service Discovery by Service Name
Database Service Hostname
Localhost vs Container Hostname
Startup Dependencies and Health Checks
```

---

## Future Roadmap

```text
V2.7 — Resume/Profile Ingestion
V2.8 — Adaptive Practice Engine Expansion
V2.9 — Readiness Analytics
V2.10 — Production Polish
```
