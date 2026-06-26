## Lemma Integration Status

HirePilot is built with a Lemma-ready workflow architecture.

The app generates structured mission artifacts that map directly to Lemma tables:

- `candidate_profiles`
- `job_missions`
- `job_requirements`
- `evidence_matches`
- `mock_answers`
- `workflow_events`

The local React app uses localStorage as a stable fallback for demo reliability. A guarded sync path is implemented to map the generated mission state into Lemma records.

Direct Lemma Cloud sync from `localhost` is blocked by browser CORS/auth origin rules, so the app prevents unsafe sync attempts in local development and keeps the workflow state locally. The same sync path is intended to run through local Lemma stack or a deployed Lemma-hosted app.