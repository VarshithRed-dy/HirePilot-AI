# HirePilot AI — Version History

## Version 1 / Phase 5 — Hosted Lemma MVP

Status: Complete

This version established the first stable MVP.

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

Final V2.2 artifact counts in demo state:

```text
risk_factors: 5+
battle_plan_items: 5
weakness_memory: 3
practice_plan_items: 5
mission_snapshots: 1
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

## Next Planned Version: V2.5 — Candidate Evidence Matching

Goal:

```text
Replace placeholder evidence matching with candidate-profile-based evidence matching.
```

Planned:

```text
Candidate evidence input
Evidence bank
Deterministic evidence matching
Confidence score
Human review/edit
Reviewed evidence used in mission creation
```
