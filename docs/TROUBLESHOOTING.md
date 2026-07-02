# HirePilot AI — Troubleshooting

This guide captures common local development, hosted deployment, Lemma sync, and demo-readiness issues for HirePilot AI.

Final submission version:

```text
V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Core thesis:

```text
Evidence Fit ≠ Interview Readiness
```

Final demo scenario:

```text
Backend/Docker Job Mission
```

---

## Quick Health Checklist

Before recording or submitting, the hosted app should show:

```text
Before mock answer:
Execution: Not Evaluated Yet
Function attempted: No
Workflow attempted: No

After weak mock answer:
Execution: Lemma Function
Attempt #1
Function attempted: Yes
Workflow attempted: No
Verdict: Weak
Score: 42/100
Risk: High
Risk Score: 78/100
```

Expected final State Inspector:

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

## Localhost CORS Guard

### Symptom

In local development, sync or native Lemma function calls may show a message like:

```text
Lemma Cloud sync is guarded in local development because browser requests from localhost are blocked by CORS.
```

Browser console may also show CORS-related errors for Lemma Cloud API calls.

### Cause

The local app runs from:

```text
http://localhost:5173
```

Hosted Lemma Cloud APIs may block browser requests from localhost due to CORS.

### Expected Behavior

This is not a product bug.

Local development is mainly for:

```text
UI testing
build testing
localStorage flow testing
fallback-path testing
```

Hosted Lemma app is used for:

```text
real Lemma hosted behavior
guarded cloud sync
native Lemma function execution path
pod access testing
final demo recording
```

### Fix

Test real hosted behavior on:

```text
https://hirepilot-ai.apps.lemma.work
```

For local development, use fallback-safe flags:

```text
VITE_ENABLE_LEMMA_AUTH=false
VITE_ENABLE_UPSERT_SYNC=false
VITE_ENABLE_LIVE_JOB_EXTRACTION=true
VITE_ENABLE_LIVE_CANDIDATE_EVIDENCE_MATCHING=true
VITE_ENABLE_LATEST_ATTEMPT_MODE=true
VITE_ENABLE_NATIVE_LEMMA_FUNCTION_PATH=false
VITE_ENABLE_NATIVE_LEMMA_WORKFLOW_PATH=false
```

---

## Hosted App Access

### Symptom

A user or judge cannot access the hosted app.

### Cause

Access may depend on Lemma hosted app / pod access settings.

The final app build does not rely on a blocking in-app AuthGuard, but the hosted Lemma environment may still require the user to have access to the app or pod.

### Fix

Add the required judge or organizer email to the Lemma pod/app access list.

For hackathon judging, add the organizer email requested by the hackathon instructions, for example:

```text
ayush@gappy.ai
```

Then ask the judge to reopen:

```text
https://hirepilot-ai.apps.lemma.work
```

If needed, ask them to use an incognito window or hard refresh.

---

## Execution Shows `Local Fallback` Before Mock Answer

### Symptom

A newly created mission shows:

```text
Execution: Local Fallback
```

before any mock answer has been submitted.

### Cause

The UI is defaulting to:

```text
local_fallback
```

instead of deriving whether an evaluation attempt has actually happened.

### Correct Behavior

Before mock answer:

```text
Execution: Not Evaluated Yet
Function attempted: No
Workflow attempted: No
```

After native Lemma function success:

```text
Execution: Lemma Function
Function attempted: Yes
Workflow attempted: No
```

After fallback execution:

```text
Execution: Local Fallback
```

### Fix

Use the shared execution-mode utility everywhere:

```text
src/utils/executionModeUtils.js
```

UI components should use:

```js
getDisplayExecutionMode(missionState)
```

instead of directly falling back to:

```js
'local_fallback'
```

Check for bad defaults:

```bash
grep -R -n "|| 'local_fallback'" src/components src/pages || true
grep -R -n '|| "local_fallback"' src/components src/pages || true
```

Expected result:

```text
No output from components/pages.
```

It is okay for `local_fallback` to appear in actual adapter/fallback logic, such as:

```text
src/workflows/evaluateMockAnswer.js
src/lemma/runHirePilotEvaluationFunction.js
src/lemma/runHirePilotMissionWorkflow.js
src/utils/executionModeUtils.js
```

---

## Native Lemma Function Does Not Run in Localhost

### Symptom

Localhost shows fallback behavior instead of:

```text
Execution: Lemma Function
```

### Cause

Localhost browser calls to Lemma Cloud may be blocked by CORS or runtime constraints.

### Expected Behavior

This is acceptable in local development.

The final native function proof should be validated through:

```text
Lemma CLI
Hosted app
```

### Fix

Use the hosted app for the final native function path test:

```text
https://hirepilot-ai.apps.lemma.work
```

The expected hosted result after submitting the weak Docker answer is:

```text
Execution: Lemma Function
Attempt #1
Function attempted: Yes
Workflow attempted: No
Weak / 42 / High risk
```

---

## Native Lemma Function CLI Test

### Function Name

```text
hirepilot_evaluate_mock_answer
```

### Weak Direct Test

```bash
lemma function run hirepilot_evaluate_mock_answer \
  --pod "$LEMMA_POD_ID" \
  --file ./pod/payloads/hirepilot-evaluate-answer-test-payload-direct.json \
  --full
```

Expected:

```text
COMPLETED / Weak / 42 / High
```

### Strong Direct Test

```bash
lemma function run hirepilot_evaluate_mock_answer \
  --pod "$LEMMA_POD_ID" \
  --file ./pod/payloads/hirepilot-evaluate-answer-strong-test-payload-direct.json \
  --full
```

Expected:

```text
COMPLETED / Strong / 88 / Low
```

### Important Payload Note

The native function expects direct top-level fields.

Correct shape:

```json
{
  "missionId": "mission_demo_backend_developer",
  "attemptId": "attempt_demo_001",
  "attemptNumber": 1,
  "question": "Explain how Docker Compose services communicate with each other.",
  "answerText": "Docker Compose helps run backend, frontend, and database together.",
  "missionState": {
    "requirementSource": "live_job_description",
    "evidenceSource": "candidate_evidence_matching"
  }
}
```

Avoid wrapping the payload like this:

```json
{
  "input_data": {
    "missionId": "mission_demo_backend_developer"
  }
}
```

The wrapped shape may be ignored by the deployed function.

---

## 400 Bad Request from Schema Mismatch

### Symptom

Browser console shows:

```text
POST .../records/bulk/create 400 Bad Request
```

Possible error:

```text
column "some_field" of relation "some_table" does not exist
```

### Cause

The frontend sent a field that does not exist in the hosted Lemma table schema.

This happened during earlier V2 development when richer local fields were sent directly to Lemma tables.

Examples of fields that may cause schema mismatch if not supported by the table:

```text
source_text
extraction_mode
extraction_reason
requirement_source
riskScore
riskLevel
weaknessTags
coveredConcepts
missingConcepts
practicePlan
attemptNumber
metadata
```

### Fix

Do one of these:

```text
Remove unsupported fields from the frontend sync payload.
OR
Add matching columns to the Lemma table schema and import the pod again.
```

Safe rule:

```text
Only send fields that exist in the target Lemma table schema.
```

### Recommended Debug Steps

```bash
lemma table list --pod "$LEMMA_POD_ID"
lemma table get job_missions --pod "$LEMMA_POD_ID"
lemma table get job_requirements --pod "$LEMMA_POD_ID"
lemma table get evidence_matches --pod "$LEMMA_POD_ID"
```

Then compare table schema fields with the frontend sync payload.

---

## Deferred Frontend Sync Tables

### Current Behavior

The app intentionally defers some rich app-state artifacts from frontend cloud sync.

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

Final deferred tables:

```text
workflow_events
mission_snapshots
mock_answers
```

### Why These Are Deferred

```text
workflow_events are deferred from frontend sync to avoid hosted bulk endpoint timeout risk.

mission_snapshots are deferred from frontend sync to avoid hosted schema mismatch risk.

mock_answers are deferred because V2.6 Latest Attempt Mode stores richer evaluation details than the current hosted mock_answers table schema accepts.
```

### Expected UI Wording

A successful sync may show skipped records.

This is okay if the UI explains:

```text
Skipped includes records intentionally deferred from frontend sync for hosted stability.
Rich app-state artifacts remain visible in the UI and State Inspector:
workflow_events, mission_snapshots, and mock_answers.
```

### Important

Deferred does not mean missing.

These artifacts remain visible in:

```text
Mission Detail
Mock Answer Feedback
Workflow Trace
State Inspector
Weakness Memory
Practice Plan
Latest Attempt Debug
local mission history
```

---

## Duplicate Sync Prevention

### Symptom

Repeated sync creates duplicate rows.

### Expected Behavior After V2.1

Repeated sync from the same browser/session should ideally show:

```text
Created: 0
Updated: 0 or more
Skipped: many
```

### Cause If Duplicates Happen

Possible reasons:

```text
External IDs changed between syncs.
Local sync registry was cleared.
Same mission was synced from another browser.
Records were created before registry support existed.
Mission history was cleared but sync registry was also cleared.
```

### Registry Key

```text
hirepilot.lemmaSyncRegistry.v2
```

### Fix

Check that external IDs remain stable:

```text
external_mission_id
external_requirement_id
external_evidence_id
external_risk_factor_id
external_battle_plan_item_id
external_weakness_id
external_practice_item_id
```

Do not clear the sync registry before repeated sync testing unless you intentionally want a fresh first-sync behavior.

---

## Mission History Reset

### Symptom

Dashboard shows duplicate-looking missions.

Example:

```text
Backend Developer / Acme AI
Backend Developer / Acme AI
Backend Developer / Acme AI
```

### Cause

Each test may create a new mission ID.

### Fix for Demo Cleanup

In the browser console, run:

```js
localStorage.removeItem('hirepilot.missions.v3');
localStorage.removeItem('hirepilot.missionIndex.v3');
```

This clears local dashboard/demo history.

### Important

This does **not** delete Lemma cloud records.

Do not describe this as deleting synced data.

Correct wording:

```text
Clear local demo history
```

Avoid:

```text
Delete Lemma records
```

### Sync Registry Note

Do not clear this unless needed:

```js
localStorage.removeItem('hirepilot.lemmaSyncRegistry.v2');
```

Keeping the registry helps avoid duplicate cloud creates when repeating sync tests.

---

## Hosted Cache / Stale Bundle

### Symptom

Hosted app does not show latest changes.

The browser may still load an older JavaScript bundle.

### Fix

From the app folder:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app

rm -rf dist
npm run build

lemma app deploy hirepilot-ai . \
  --pod "$LEMMA_POD_ID" \
  --dist-dir dist \
  -y
```

Then:

```text
Hard refresh the browser.
Open in incognito.
Confirm the new bundle name in browser DevTools.
```

---

## Build Fails Because File Path Is Wrong

### Symptom

Build error:

```text
Could not resolve '../utils/missionSummary'
```

or:

```text
Could not resolve '../utils/executionModeUtils'
```

### Cause

The file does not exist at the exact expected path or has casing mismatch.

Example correct paths:

```text
app/src/utils/missionSummary.js
app/src/utils/executionModeUtils.js
app/src/utils/conceptLabels.js
app/src/utils/keywordUtils.js
```

### Fix

Run:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app

ls -la src/utils
find src/utils -maxdepth 1 -type f -print
```

Fix filename/path casing if needed.

---

## `missionState is not defined`

### Symptom

Console shows:

```text
MissionDetail.jsx:34 Uncaught ReferenceError: missionState is not defined
```

### Cause

A mission-state derived value was defined outside the `MissionDetail()` component before `missionState` existed.

Example wrong code:

```js
const displayExecutionMode = getDisplayExecutionMode(missionState);
```

at the top level of the file.

### Fix

Move it inside the component after `missionState` exists and after the `if (!missionState)` guard:

```js
const displayExecutionMode = getDisplayExecutionMode(missionState);
```

It should be near:

```js
const hasSubmittedMockAnswer = mockAnswers.length > 0;
const currentMissionId = getExternalMissionId(missionState);
const displayExecutionMode = getDisplayExecutionMode(missionState);
```

Confirm:

```bash
grep -n "const displayExecutionMode" src/pages/MissionDetail.jsx
```

Expected:

```text
Only one result, inside the MissionDetail component.
```

---

## `.map()` or `.filter()` on Undefined

### Symptom

UI goes blank and console shows:

```text
Cannot read properties of undefined (reading 'map')
```

or:

```text
Cannot read properties of undefined (reading 'filter')
```

### Cause

A component expected an array, but received `undefined`, `null`, or a snake_case/camelCase mismatch.

### Fix Pattern

Use safe array normalization:

```js
function firstArray(...values) {
  return values.find((value) => Array.isArray(value)) ?? [];
}
```

or:

```js
const safeItems = Array.isArray(items) ? items : [];
```

Components that should stay defensive:

```text
MissionDetail
EvidenceFitTable
MockAnswerPanel
WeaknessMemory
UpdatedPracticePlan
InterviewRiskCard
LemmaStateInspector
WorkflowTrace
EvidenceMatchReviewPanel
EvidenceMatchEditCard
ExtractedRequirementsReviewPanel
```

---

## Old `V2.5` Text Appears in UI

### Symptom

UI says:

```text
V2.5 matches each job requirement against the candidate evidence library.
```

### Cause

Old version-specific copy remained in a component.

### Fix

Search:

```bash
grep -R -n "V2.5\|v2.5" src || true
```

Replace user-facing text with product wording:

```text
Candidate Evidence Matching compares each job requirement against structured candidate proof.
```

Version-specific details can remain in README/docs if intentionally describing project history.

---

## Noisy Matched Keyword Badges

### Symptom

Matched keyword badges show generic words like:

```text
on
or
for
and
a
working
learn
using
candidate
understand
hands
```

### Cause

The matcher surfaced stop words or weak generic keywords.

### Fix

Use:

```text
src/utils/keywordUtils.js
```

and render cleaned keywords using:

```js
cleanMatchedKeywords()
```

Expected Docker-related keywords:

```text
docker
docker compose
container
containerization
networking
service discovery
```

---

## Broken Source Snippets

### Symptom

Requirement cards show snippets like:

```text
, Express
```

or:

```text
on experience...
```

### Cause

The extracted source snippet was too short or cut from a poor boundary.

### Fix

Use fallback source text logic.

If snippet is too short, starts with punctuation, or is placeholder-like, display:

```text
requirement description
```

or:

```text
requirement title
```

instead.

---

## Build Command

Run from the app folder:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app
npm run build
```

Do not run `npm run build` from the repo root unless root package scripts exist.

---

## Final Hosted Build Command

Use from the app folder:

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

Do not hardcode the pod ID in docs.

---

## Final Hosted Deploy Command

Use from the app folder:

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

---

## Final Demo Smoke Test

Before recording, verify:

```text
Dashboard loads
Backend/Docker mission creates successfully
Extracted requirements count is 6
Evidence matches count is 6
Risk factors count is 6
Before mock answer: Execution = Not Evaluated Yet
After mock answer: Execution = Lemma Function
Weak answer result = Weak / 42 / High
mock_answers = 1
workflow_events = 11
latest_attempt_events = 4
Sync completes without 400 errors
Dashboard shows one clean mission
```

---

## Final Demo Reset

Before recording, clear only local mission history:

```js
localStorage.removeItem('hirepilot.missions.v3');
localStorage.removeItem('hirepilot.missionIndex.v3');
```

Avoid clearing the sync registry unless required:

```js
localStorage.removeItem('hirepilot.lemmaSyncRegistry.v2');
```

---

## Final Demo Scenario

Use the Backend/Docker scenario.

Do not use the Full Stack JD for final submission.

Final weak answer:

```text
Docker Compose helps run backend, frontend, and database together.
```

Expected result:

```text
Weak / 42 / High risk
```

Final product story:

```text
The candidate has strong Docker Compose evidence, but the weak answer exposes hidden interview-readiness risk.
```

---

## Do Not Fix Before Submission

Avoid risky new work before final submission:

```text
Resume upload
Native Lemma workflow graph
Full Stack JD generalization
New scoring engine
New table schemas
Cloud-side mission history listing
Analytics charts
Multiple candidate profiles
Role/company inference
```

These are future roadmap items, not final V2.6 blockers.

---

## Final Submission Version

```text
HirePilot AI V2.6 — Native Lemma Function Path + Latest Attempt Mode
```

Final thesis:

```text
Evidence Fit ≠ Interview Readiness
```

Final demo proof:

```text
Backend/Docker Job Mission
Evidence Fit: 77/100
Interview Risk: High / 77
Execution: Lemma Function
Mock answer: Weak / 42 / High risk
Workflow events: 11
State Inspector: clean generated artifacts
```
