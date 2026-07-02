# HirePilot AI — Setup and Deployment Guide

This document explains how to set up, run, build, deploy, and verify HirePilot AI V2.6.

Current version:

```text
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Core thesis:

```text
Evidence Fit ≠ Interview Readiness
```

The final demo focuses on a Backend/Docker Job Mission where the candidate has strong Docker Compose project evidence, but still shows interview-readiness risk when they cannot clearly explain Docker Compose networking.

---

## 1. Project Structure

Recommended root path:

```bash
/Users/varshith/Desktop/projectsFromScratch/hirepilot-ai
```

Main app folder:

```bash
/Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app
```

Important folders:

```text
app/                  React + Vite frontend app
app/src/              Application source code
app/src/lemma/        Lemma client, sync, and function adapter logic
app/src/workflows/    Job Mission and mock-answer workflow logic
app/src/components/   UI components
pod/tables/           Lemma table schema definitions
pod/payloads/         Lemma function test payloads
docs/                 Supporting documentation
README.md             Project overview and submission notes
```

---

## 2. Prerequisites

Install:

```text
Node.js
npm
Git
Lemma CLI
```

Confirm Node and npm:

```bash
node -v
npm -v
```

Confirm Lemma CLI:

```bash
lemma --help
```

Confirm you are authenticated with Lemma CLI:

```bash
lemma auth status
```

If needed, log in:

```bash
lemma auth login
```

---

## 3. Environment Variables

Environment variables should be kept in local files or passed during build.

Do not commit:

```text
.env.local
.env
node_modules
dist
```

The app expects these values when using hosted Lemma features:

```text
VITE_LEMMA_POD_ID
VITE_LEMMA_API_URL
VITE_LEMMA_AUTH_URL
VITE_ENABLE_LEMMA_AUTH
VITE_ENABLE_UPSERT_SYNC
VITE_ENABLE_LIVE_JOB_EXTRACTION
VITE_ENABLE_LIVE_CANDIDATE_EVIDENCE_MATCHING
VITE_ENABLE_LATEST_ATTEMPT_MODE
VITE_ENABLE_NATIVE_LEMMA_FUNCTION_PATH
VITE_ENABLE_NATIVE_LEMMA_WORKFLOW_PATH
```

Do not hardcode the pod ID in README or public docs.

---

## 4. Local Development Setup

From the root folder:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app
npm install
```

Create local environment file if needed:

```bash
touch .env.local
```

Recommended local `.env.local`:

```text
VITE_ENABLE_LEMMA_AUTH=false
VITE_ENABLE_UPSERT_SYNC=false
VITE_ENABLE_LIVE_JOB_EXTRACTION=true
VITE_ENABLE_LIVE_CANDIDATE_EVIDENCE_MATCHING=true
VITE_ENABLE_LATEST_ATTEMPT_MODE=true
VITE_ENABLE_NATIVE_LEMMA_FUNCTION_PATH=false
VITE_ENABLE_NATIVE_LEMMA_WORKFLOW_PATH=false

VITE_LEMMA_POD_ID=<your-pod-id>
VITE_LEMMA_API_URL=https://api.lemma.work
VITE_LEMMA_AUTH_URL=https://lemma.work/auth
```

Run locally:

```bash
npm run dev
```

Local app usually opens at:

```text
http://localhost:5173
```

---

## 5. Localhost Behavior

Localhost is mainly for UI and workflow testing.

Direct browser calls from localhost to Lemma Cloud may be blocked by browser CORS. This is expected.

For local development:

```text
Lemma auth disabled
Cloud sync disabled
Native Lemma function path disabled
Local deterministic fallback enabled
Latest Attempt Mode enabled
```

Local testing should verify:

```text
Dashboard loads
Create Mission loads
JD extraction works
Candidate Evidence Matching works
Mission Detail renders
Before mock answer: Execution = Not Evaluated Yet
Mock answer fallback path works locally
No undefined.map errors
No missionState is not defined errors
```

Do not use localhost to prove native Lemma browser execution.

Use hosted app and Lemma CLI for that.

---

## 6. Build Locally

From the app folder:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app
rm -rf dist
npm run build
```

Expected:

```text
Build successful
```

Warnings about bundle size or icon library size are acceptable.

Build errors must be fixed before deployment.

---

## 7. Hosted Build Configuration

Use this stable hosted build shape:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app

rm -rf dist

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

Recommended hosted flags:

```text
VITE_ENABLE_LEMMA_AUTH=false
VITE_ENABLE_UPSERT_SYNC=true
VITE_ENABLE_LIVE_JOB_EXTRACTION=true
VITE_ENABLE_LIVE_CANDIDATE_EVIDENCE_MATCHING=true
VITE_ENABLE_LATEST_ATTEMPT_MODE=true
VITE_ENABLE_NATIVE_LEMMA_FUNCTION_PATH=true
VITE_ENABLE_NATIVE_LEMMA_WORKFLOW_PATH=false
```

Reasoning:

```text
AuthGuard is disabled so the app loads reliably.
Hosted sync is enabled for schema-safe mission artifacts.
Native Lemma function path is enabled.
Native workflow graph path remains disabled.
Latest Attempt Mode stays enabled.
```

---

## 8. Deploy to Lemma

From the app folder:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app
```

Deploy:

```bash
lemma app deploy hirepilot-ai . \
  --pod "$LEMMA_POD_ID" \
  --dist-dir dist \
  -y
```

Hosted app:

```text
https://hirepilot-ai.apps.lemma.work
```

Access may require being added to the Lemma pod.

---

## 9. Lemma Table Schemas

Table schemas are stored under:

```text
pod/tables/
```

Core tables:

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

Final frontend sync writes only schema-safe mission artifacts.

Synced tables:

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

Deferred frontend sync tables:

```text
workflow_events
mission_snapshots
mock_answers
```

Why deferred:

```text
workflow_events are visible in the UI but deferred from frontend sync to avoid hosted bulk endpoint timeout risk.

mission_snapshots are visible in the UI but deferred from frontend sync to avoid hosted schema mismatch risk.

mock_answers are visible in the UI but deferred because V2.6 Latest Attempt Mode stores richer evaluation fields than the current hosted table schema accepts.
```

These deferred artifacts remain visible in:

```text
Mock Answer Feedback
Weakness Memory
Practice Plan
Workflow Trace
State Inspector
Latest Attempt Debug
local mission history
```

---

## 10. Native Lemma Function

V2.6 uses a native Lemma function for mock-answer evaluation.

Function name:

```text
hirepilot_evaluate_mock_answer
```

Function purpose:

```text
Evaluate a Docker Compose mock interview answer and return:
score
verdict
risk level
risk score
missing concepts
covered concepts
weakness tags
practice recommendations
```

The function is validated with direct top-level payloads.

Weak answer expected result:

```text
Weak / 42 / High risk
```

Strong answer expected result:

```text
Strong / 88 / Low risk
```

---

## 11. Native Lemma Function CLI Tests

From project root:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai
```

Weak direct test:

```bash
lemma function run hirepilot_evaluate_mock_answer \
  --pod "$LEMMA_POD_ID" \
  --file ./pod/payloads/hirepilot-evaluate-answer-test-payload-direct.json \
  --full
```

Expected weak result:

```text
Status: COMPLETED
Verdict: Weak
Score: 42
Risk Score: 78
Risk Level: High
```

Strong direct test:

```bash
lemma function run hirepilot_evaluate_mock_answer \
  --pod "$LEMMA_POD_ID" \
  --file ./pod/payloads/hirepilot-evaluate-answer-strong-test-payload-direct.json \
  --full
```

Expected strong result:

```text
Status: COMPLETED
Verdict: Strong
Score: 88
Risk Score: 25
Risk Level: Low
```

---

## 12. Final Demo Scenario

The final demo should use the Backend/Docker scenario only.

Final role:

```text
Backend Developer
```

Final company:

```text
Acme AI
```

Final extracted requirement set:

```text
FastAPI / Python backend APIs — Must-have
SQL database design — Must-have
Docker / Docker Compose — Important
AWS / cloud deployment — Nice-to-have
CI/CD pipelines — Important
Automated testing — Important
```

Final score snapshot:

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

Final weak mock answer:

```text
Docker Compose helps run backend, frontend, and database together.
```

Final missing concepts:

```text
Internal Docker Network
Service Discovery by Service Name
Database Service Hostname
Localhost vs Container Hostname
Startup Dependencies and Health Checks
```

---

## 13. Final Hosted Smoke Test

Before recording or submitting, open:

```text
https://hirepilot-ai.apps.lemma.work
```

In browser console, clear local mission history:

```js
localStorage.removeItem('hirepilot.missions.v3');
localStorage.removeItem('hirepilot.missionIndex.v3');
```

Do not clear the sync registry unless you intentionally want fresh cloud creates:

```js
localStorage.removeItem('hirepilot.lemmaSyncRegistry.v2');
```

Keeping the sync registry helps avoid duplicate cloud record creation during repeated sync tests.

Final smoke test:

```text
1. Dashboard loads.
2. Create Mission opens.
3. Use Backend/Docker job description.
4. Extract 6 requirements.
5. Confirm React and Kubernetes are not extracted.
6. Match Candidate Evidence.
7. Create Job Mission.
8. Confirm Evidence Fit around 77/100.
9. Confirm Interview Risk is High / around 77.
10. Confirm before mock answer: Execution = Not Evaluated Yet.
11. Confirm Function attempted = No.
12. Confirm Workflow attempted = No.
13. Submit weak Docker answer once.
14. Confirm after mock answer: Execution = Lemma Function.
15. Confirm Attempt #1.
16. Confirm Function attempted = Yes.
17. Confirm Workflow attempted = No.
18. Confirm Weak / 42 / High risk.
19. Confirm Weakness Memory updates.
20. Confirm Practice Plan updates.
21. Confirm Workflow Trace shows 11 clean events.
22. Confirm State Inspector counts are clean.
23. Sync Mission to Lemma.
24. Confirm no 400 errors.
25. Repeat sync once.
26. Confirm no crash or duplicate-create behavior.
27. Return to Dashboard.
28. Confirm one clean mission.
```

Expected clean State Inspector:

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

## 14. Console Error Checklist

Before recording, confirm the browser console does not show:

```text
missionState is not defined
Cannot read properties of undefined
undefined.map
setIsEvaluatingAnswer is not defined
Cannot read properties of undefined (reading 'auth')
POST /mock_answers/records/bulk/create 400
POST /job_requirements/records/bulk/create 400
POST /mission_snapshots/records/bulk/create 400
workflow_events 503
```

If CORS appears only during localhost testing, that is expected.

If CORS appears on the hosted app, investigate before recording.

---

## 15. Final Demo Recording Flow

Recommended 3–4 minute flow:

```text
1. Open hosted app.
2. Show Dashboard briefly.
3. Create a Backend/Docker Job Mission.
4. Extract 6 requirements.
5. Match candidate evidence.
6. Show Docker evidence as Strong but Interview Risk as High.
7. Create Job Mission.
8. Show Evidence Fit: 77/100.
9. Show Interview Risk: High / 77.
10. Show Execution: Not Evaluated Yet.
11. Show Native Lemma Function proof card.
12. Submit weak Docker Compose answer once.
13. Show Execution: Lemma Function.
14. Show Weak / 42 / High risk.
15. Show missing Docker concepts.
16. Show Weakness Memory update.
17. Show updated Practice Plan.
18. Show Workflow Trace with 11 events.
19. Show State Inspector counts.
20. Sync schema-safe artifacts to Lemma.
21. Return to Dashboard.
```

Do not use the Full Stack JD in the final recording.

Do not submit multiple mock answers during the final recording.

---

## 16. Final Demo Talk Track

Suggested talk track:

```text
HirePilot AI is a Lemma-powered Job Mission workflow for technical interview readiness.

The key idea is that Evidence Fit is not the same as Interview Readiness. A candidate may have strong project evidence for a job requirement, but still carry interview risk if they cannot explain that evidence clearly under pressure.

In this demo, HirePilot creates a Backend/Docker Job Mission. It extracts six job requirements, matches them against structured candidate evidence, calculates Evidence Fit, and separately calculates Interview Risk.

The candidate has strong Docker Compose evidence, but Docker explanation is still high risk. When I submit a weak mock answer, the native Lemma function evaluates it as Weak, 42 out of 100, with High risk.

HirePilot then updates weakness memory, creates a targeted practice plan, and records the full workflow trace. This turns interview preparation into a structured workflow, not just a chatbot conversation.
```

---

## 17. Troubleshooting

### App loads blank page

Check console for:

```text
missionState is not defined
undefined.map
Cannot read properties of undefined
```

Run:

```bash
npm run build
```

Then fix the rendering error before redeploying.

---

### Mission shows Local Fallback before mock answer

Expected before mock answer:

```text
Execution: Not Evaluated Yet
```

If it shows Local Fallback before answering, check UI components for default fallback logic:

```bash
grep -R -n "|| 'local_fallback'" src/components src/pages || true
grep -R -n '|| "local_fallback"' src/components src/pages || true
```

There should be no UI default to local fallback before evaluation.

---

### Native function does not run in hosted app

If hosted app falls back after submit, the demo can still proceed because the native function is CLI verified.

Check:

```bash
lemma function run hirepilot_evaluate_mock_answer \
  --pod "$LEMMA_POD_ID" \
  --file ./pod/payloads/hirepilot-evaluate-answer-test-payload-direct.json \
  --full
```

Expected:

```text
Weak / 42 / High risk
```

If CLI works, the function proof is valid.

---

### Sync returns 400

Check which table failed.

Expected deferred tables:

```text
workflow_events
mission_snapshots
mock_answers
```

These should not be sent through frontend sync.

If `job_requirements` fails, confirm the mapper is schema-safe and does not send unsupported fields such as raw source snippets or rich metadata.

---

### Duplicate dashboard missions

Clear local mission history:

```js
localStorage.removeItem('hirepilot.missions.v3');
localStorage.removeItem('hirepilot.missionIndex.v3');
```

Reload the hosted app.

Avoid clearing the sync registry unless needed.

---

## 18. Final Git Commands

After final smoke test and README updates:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai

git status
git add app pod docs README.md SETUP_AND_DEPLOYMENT.md
git commit -m "chore: finalize HirePilot V2.6 submission version"
git tag v2.6-submission-ready
git log --oneline --decorate -12
```

Push:

```bash
git push origin main
git push origin --tags
```

If the active branch is not `main`, push the correct branch.

---

## 19. Submission Assets

Final submission package:

```text
Hosted Lemma app:
https://hirepilot-ai.apps.lemma.work

GitHub repository:
https://github.com/VarshithRed-dy/HirePilot-AI

Version:
V2.6 — Native Lemma Function Path + Latest Attempt Mode

Core thesis:
Evidence Fit ≠ Interview Readiness

Final demo:
Backend/Docker Job Mission
```

Also ensure Lemma pod/app access is granted to the required judges or organizer email.

---

## 20. Final Submission Checklist

Submit only when all of this is true:

```text
Hosted app loads
Dashboard works
Create Mission works
Backend/Docker JD extracts 6 requirements
No React or Kubernetes requirement appears
Candidate Evidence Matching works
Mission Detail opens
Before mock answer: Execution = Not Evaluated Yet
After mock answer: Execution = Lemma Function
Weak answer result = Weak / 42 / High risk
mock_answers = 1
workflow_events = 11
latest_attempt_events = 4
Workflow Trace labels are clean
State Inspector counts are clean
Sync completes without 400 errors
README is updated to final V2.6 state
Demo video is recorded
GitHub repo is pushed
Tag v2.6-submission-ready exists
```

---

## Final Note

HirePilot AI V2.6 is intentionally scoped around a focused Backend/Docker interview-readiness workflow.

The product does not claim to perfectly generalize to every job description yet. Instead, it validates the full workflow through one strong scenario:

```text
Strong project evidence
+
Weak interview explanation
=
High interview-readiness risk
```

That is the core product insight:

```text
Evidence Fit ≠ Interview Readiness
```
