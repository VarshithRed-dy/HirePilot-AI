# HirePilot AI — Troubleshooting

## Localhost CORS Guard

### Symptom

In local development, sync may show:

```text
Lemma Cloud sync is guarded in local development because browser requests from localhost are blocked by CORS.
```

### Cause

The local app runs from:

```text
http://localhost:5173
```

Hosted Lemma Cloud APIs may block browser requests from localhost due to CORS.

### Expected Behavior

This is not a bug.

Local development is for:

```text
UI testing
build testing
localStorage flow testing
```

Hosted Lemma app is for:

```text
real Lemma auth
real cloud sync
record creation
pod access testing
```

### Fix

Test real sync on the hosted app:

```text
https://hirepilot-ai.apps.lemma.work
```

---

## Lemma Auth

### Symptom

Hosted app asks the user to sign in or request access.

### Cause

The hosted app uses Lemma AuthGuard in hosted mode.

Users must be signed in and have access to the pod.

### Fix

Add the required user or judge email to the Lemma pod.

For hackathon judging, add:

```text
ayush@gappy.ai
```

Then ask the user to reopen the hosted app.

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

This happened during V2.4 when new metadata fields were sent to `job_missions`.

Example unsupported fields:

```text
extraction_mode
extraction_reason
requirement_source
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
Only send fields that exist in the table schema.
```

### Recommended Debug Steps

```bash
lemma table list --pod $LEMMA_POD_ID
lemma table get job_missions --pod $LEMMA_POD_ID
lemma table get evidence_matches --pod $LEMMA_POD_ID
```

Then compare schema fields with the frontend sync payload.

---

## Duplicate Sync Prevention

### Symptom

Repeated sync creates duplicate rows.

### Expected Behavior After V2.1

Repeated sync should show:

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
Records were created before registry existed.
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
external_mock_answer_id
external_risk_factor_id
external_battle_plan_item_id
external_weakness_id
external_practice_item_id
```

Do not clear the sync registry before repeated sync testing.

---

## Mission History Reset

### Symptom

Dashboard shows duplicate-looking missions or inflated mock answer counts.

Example:

```text
Backend Developer / Acme AI
Backend Developer / Acme AI
Backend Developer / Acme AI
```

### Cause

Each test may create a new mission ID.

Repeated mock answer testing may also inflate:

```text
mock_answers
workflow_events
weakness counts
```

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
Reset Demo State
```

Avoid:

```text
Delete Lemma records
```

---

## Hosted Cache / Stale Bundle

### Symptom

Hosted app does not show latest changes.

The browser may still load an older JS bundle.

### Fix

From the app folder:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app

rm -rf dist
npm run build

lemma app deploy hirepilot-ai . \
  --pod $LEMMA_POD_ID \
  --dist-dir dist \
  -y
```

Then:

```text
Hard refresh the browser.
Open in incognito.
Confirm new bundle name in browser dev tools.
```

---

## Build Fails Because File Path Is Wrong

### Symptom

Build error:

```text
Could not resolve '../utils/missionSummary'
```

### Cause

The file does not exist at the exact expected path or has case mismatch.

Correct path:

```text
app/src/utils/missionSummary.js
```

### Fix

Run:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app

ls -la src/utils/missionSummary.js
find src/utils -maxdepth 1 -type f -print
```

Fix filename/path casing if needed.

---

## Build Command

Use:

```bash
cd /Users/varshith/Desktop/projectsFromScratch/hirepilot-ai/app
npm run build
```

Do not run `npm run build` from repo root unless root package scripts exist.

---

## Hosted Deploy Command

Use from the app folder:

```bash
VITE_ENABLE_LEMMA_AUTH=true \
VITE_ENABLE_UPSERT_SYNC=true \
VITE_ENABLE_LIVE_JOB_EXTRACTION=true \
VITE_LEMMA_POD_ID=$LEMMA_POD_ID \
VITE_LEMMA_API_URL=https://api.lemma.work \
VITE_LEMMA_AUTH_URL=https://lemma.work/auth \
npm run build

lemma app deploy hirepilot-ai . \
  --pod $LEMMA_POD_ID \
  --dist-dir dist \
  -y
```

Do not hardcode the pod ID in docs.
