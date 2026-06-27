# HirePilot AI — Submission Notes

## Problem Statement

Students and early-career candidates often apply to jobs based on surface-level resume or project matches.

They may have relevant projects, but they do not know whether they can explain those projects well enough in an interview.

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

---

## Product Summary

HirePilot AI is a Lemma-powered Job Mission workflow for interview readiness.

The product lets a user:

```text
paste a job description
extract structured job requirements
review and edit requirements
create a Job Mission
see Evidence Fit
see Interview Risk
submit mock answers
get weakness feedback
update weakness memory
regenerate a practice plan
track missions in a dashboard
sync mission artifacts to Lemma
```

The product is built around one work object:

```text
Job Mission
```

A Job Mission stores the candidate's preparation state for one role.

---

## Current Stable Version

```text
V2.4 — Live Job Description Extraction
```

Completed:

```text
Version 1 / Phase 5 — Hosted Lemma MVP
V2.1 — Idempotent Lemma Sync
V2.2 — Expanded Data Model
V2.3 — Mission History Dashboard
V2.4 — Live Job Description Extraction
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

Add the GitHub repository link here:

```text
<ADD_GITHUB_REPO_LINK_HERE>
```

Recommended before final submission:

```text
Confirm README renders correctly.
Confirm docs folder is visible.
Confirm no .env.local file is committed.
Confirm no pod ID or secret values are exposed.
```

---

## Demo Video

Add the demo video link here:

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
Paste JD
Extract requirements
Review requirements
Create Job Mission
Show Evidence Fit
Show Interview Risk
Submit weak Docker answer
Show weakness memory update
Show practice plan update
Show dashboard
Sync to Lemma
Repeat sync to show Created: 0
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
hosted auth
pod-based app access
table schemas
structured record sync
mission artifact persistence
expanded readiness artifact modeling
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

Expanded tables:

```text
risk_factors
battle_plan_items
weakness_memory
practice_plan_items
mission_snapshots
```

Frontend synced tables:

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

Deferred from frontend sync:

```text
workflow_events
mission_snapshots
```

Reason:

```text
These are generated locally, but deferred from frontend sync to avoid hosted bulk endpoint timeout/schema risks.
```

---

## Known Limitations

### 1. Requirement extraction is deterministic

V2.4 uses deterministic local extraction, not LLM-based extraction.

Reason:

```text
Stable demo behavior and human review/edit were prioritized before submission.
```

Future improvement:

```text
Native Lemma workflow/agent extraction.
```

---

### 2. Evidence matching is currently keyword/rule based

The app maps extracted requirements to candidate evidence using deterministic logic.

Future improvement:

```text
V2.5 Candidate Evidence Matching
```

---

### 3. Mission history is local-first

The dashboard uses browser localStorage.

Reason:

```text
The hosted frontend SDK does not expose reliable cloud-side records.list behavior.
```

Future improvement:

```text
Native Lemma server-side workflow/function read path.
```

---

### 4. Sync idempotency is frontend-registry based

Repeated sync is protected using a local registry.

Current behavior:

```text
Same browser + same mission + same registry = no duplicate creates.
```

Future improvement:

```text
True server-side upsert by external ID.
```

---

### 5. workflow_events and mission_snapshots are deferred

These are generated locally but not currently synced from the hosted frontend.

Future improvement:

```text
Write these through native Lemma workflows/functions.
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
✅ V2.4 submission-ready tag created
```
