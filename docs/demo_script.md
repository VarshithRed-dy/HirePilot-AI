# HirePilot AI — Final 3-Minute Demo Script

## Opening — 15 seconds

Hi, this is HirePilot AI, a Lemma-powered Job Mission workflow for technical interview readiness.

The core idea is simple:

Evidence Fit is not the same as Interview Readiness.

A candidate may have strong project evidence for a job requirement, but still be high-risk if they cannot explain that evidence clearly under interview pressure.

---

## Step 1 — Create Backend/Docker Job Mission — 25 seconds

I start by creating a Backend Developer Job Mission.

HirePilot extracts a focused set of structured requirements from the job description:

* FastAPI / Python backend APIs
* SQL database design
* Docker / Docker Compose
* AWS / cloud deployment
* CI/CD pipelines
* Automated testing

The important part is that these requirements are no longer buried inside a paragraph. They become reviewable mission inputs.

---

## Step 2 — Review Requirements — 20 seconds

Before creating the mission, the user can review and edit the extracted requirements.

The workflow stays human-in-the-loop. The user can edit the title, description, importance, category, interview probe, remove a requirement, or add a custom one.

For this demo, the final Backend/Docker mission uses six clean requirements.

---

## Step 3 — Match Candidate Evidence — 25 seconds

Next, HirePilot matches each job requirement against the candidate’s structured project evidence.

For example, the candidate has strong Docker Compose evidence from an Inventory System project. But HirePilot also tracks interview risk separately, because having project evidence does not mean the candidate can explain the concept well in an interview.

This is where the product separates Evidence Fit from Interview Readiness.

---

## Step 4 — Mission Detail and Scores — 30 seconds

After creating the mission, HirePilot calculates:

* Evidence Fit: 77/100
* Interview Risk: High / 77
* Decision
* Next action
* Battle plan

This mission becomes a persistent work object, not just a one-time chatbot response.

Before any mock answer is submitted, the execution state is:

Execution: Not Evaluated Yet

That means the native evaluation path has not run yet.

---

## Step 5 — Native Lemma Function Proof — 25 seconds

HirePilot V2.6 includes a native Lemma function called:

hirepilot_evaluate_mock_answer

The function is CLI verified with two direct payloads:

* Weak Docker answer → Weak / 42 / High risk
* Strong Docker answer → Strong / 88 / Low risk

In the hosted app, the execution path is shown clearly. Before submitting an answer, it waits for evaluation. After the answer is submitted, the latest attempt runs through the Lemma Function path.

---

## Step 6 — Submit Weak Docker Answer — 35 seconds

Now I submit a weak mock answer:

Docker Compose helps run backend, frontend, and database together.

This answer is not completely wrong, but it is too shallow for an interview.

HirePilot evaluates it through the native Lemma function and returns:

* Verdict: Weak
* Score: 42/100
* Risk: High
* Risk Score: 78/100

The system identifies missing concepts such as:

* Internal Docker Network
* Service Discovery by Service Name
* Database Service Hostname
* Localhost vs Container Hostname
* Startup Dependencies and Health Checks

This proves the key product insight: the candidate has Docker project evidence, but still has interview-readiness risk.

---

## Step 7 — Adaptive Practice Loop — 25 seconds

After the weak answer, HirePilot updates the mission.

It updates:

* Weakness Memory
* Practice Plan
* Workflow Trace
* Mission status
* Latest Attempt state

The updated practice plan becomes focused on the exact Docker explanation gaps that could hurt the candidate in an interview.

For example:

* Explain Docker Compose service networking
* Clarify localhost versus container hostnames
* Discuss startup dependencies and health checks

---

## Step 8 — Workflow Trace and State Inspector — 25 seconds

The Workflow Trace shows the full Job Mission flow:

* Created Job Mission
* Loaded Candidate Profile
* Extracted 6 Requirements
* Matched Candidate Evidence
* Calculated Evidence Fit Score
* Calculated Interview Risk Score
* Generated Battle Plan
* Mock Answer Submitted
* Mock Answer Evaluated
* Weakness Memory Updated
* Practice Plan Updated

The State Inspector proves the app generated real structured artifacts:

* job_requirements: 6
* evidence_matches: 6
* risk_factors: 6
* mock_answers: 1
* workflow_events: 11
* latest_attempt_events: 4
* weakness_memory: 3
* practice_plan_items: 3

---

## Step 9 — Lemma Sync — 25 seconds

Finally, I sync the mission to Lemma.

HirePilot syncs schema-safe mission artifacts such as:

* candidate profile
* job mission
* job requirements
* evidence matches
* risk factors
* battle plan items
* weakness memory
* practice plan items

Richer app-state artifacts like workflow_events, mission_snapshots, and mock_answers remain visible in the UI and State Inspector, but are deferred from frontend sync for hosted stability.

This keeps the demo stable while still preserving the full workflow state in the product experience.

---

## Closing — 15 seconds

HirePilot AI helps candidates focus on the exact areas where they may fail under interview pressure, even when their projects look strong on paper.

It turns interview preparation into a persistent, structured, Lemma-powered Job Mission workflow.

The main takeaway is:

Evidence Fit is not Interview Readiness.
