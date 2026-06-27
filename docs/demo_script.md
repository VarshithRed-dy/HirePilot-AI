# HirePilot AI — Demo Script

## 3-Minute Demo Script

### Opening — 15 seconds

Hi, this is HirePilot AI, a Lemma-powered Job Mission workflow for interview readiness.

The main idea is simple:

```text
Evidence Fit is not the same as Interview Readiness.
```

A candidate may have strong project evidence for a job requirement, but still fail the interview if they cannot explain that evidence clearly under pressure.

---

### Step 1 — Paste Job Description — 25 seconds

I start by pasting a Backend Developer job description.

HirePilot extracts structured requirements from the JD, such as:

```text
FastAPI / Python backend APIs
SQL database design
Docker / Docker Compose
AWS / cloud deployment
CI/CD pipelines
Automated testing
Kubernetes deployment
React frontend development
```

The important part is that the requirements are not hidden inside a paragraph anymore. They become reviewable mission inputs.

---

### Step 2 — Review Requirements — 20 seconds

Before creating the mission, the user can review and edit the extracted requirements.

This keeps the workflow human-in-the-loop.

The user can:

```text
edit requirement title
edit description
change importance
change category
edit interview probe
remove a requirement
add a custom requirement
```

---

### Step 3 — Create Job Mission — 25 seconds

After review, I create the Job Mission.

HirePilot now calculates:

```text
Evidence Fit
Interview Risk
Decision
Next Action
Battle Plan
```

This mission becomes a persistent work object, not just a one-time chatbot response.

---

### Step 4 — Explain the Key Product Insight — 35 seconds

The strongest example is Docker Compose.

The candidate has Docker Compose project evidence, so Evidence Fit can be strong.

But HirePilot still marks Interview Risk as high because interviews often ask deeper questions:

```text
How do Docker Compose services communicate?
Why does the backend use the database service name instead of localhost?
What is Docker's internal DNS doing?
How do health checks and startup dependencies work?
```

So the product separates:

```text
Resume/project evidence
```

from:

```text
Interview explanation readiness
```

That is the core value.

---

### Step 5 — Docker Weak Answer — 30 seconds

Now I submit a weak mock answer:

```text
Docker Compose helps run backend, frontend, and database together.
```

This answer is not wrong, but it is shallow.

HirePilot identifies that the candidate missed:

```text
internal Docker network
service discovery by service name
backend connecting to database hostname
why localhost is wrong inside a container
health checks and startup dependency
```

---

### Step 6 — Adaptive Practice — 25 seconds

After the weak answer, HirePilot updates the mission.

It updates:

```text
mock answer history
weakness memory
practice plan
workflow trace
mission status
```

The practice plan becomes focused on the exact explanation gaps that could hurt the candidate in an interview.

---

### Step 7 — Dashboard — 20 seconds

The dashboard tracks all Job Missions.

It shows:

```text
role
company
mission status
Evidence Fit
Interview Risk
top weakness
sync status
last updated
```

This makes HirePilot a mission-control surface for job readiness.

---

### Step 8 — Lemma Sync — 25 seconds

Finally, I sync the mission to Lemma.

HirePilot materializes mission artifacts into Lemma tables, including:

```text
candidate profile
job mission
job requirements
evidence matches
mock answers
risk factors
battle plan items
weakness memory
practice plan items
```

On repeated sync, the app shows:

```text
Created: 0
```

This proves the V2.1 idempotent sync protection is working.

---

### Closing — 15 seconds

HirePilot AI helps candidates focus on the exact areas where they may fail under pressure, even when their projects look strong on paper.

It turns job preparation into a persistent, structured, Lemma-powered workflow.

---

## Docker Weak Answer

Use this exact weak answer during the demo:

```text
Docker Compose helps run backend, frontend, and database together.
```

Expected missing points:

```text
internal Docker network
service discovery by service name
backend connecting to db hostname
why localhost is wrong inside backend container
health checks/startup dependency
```

Expected explanation:

```text
The answer is too shallow. It describes what Docker Compose does but does not explain how containers communicate or how service discovery works.
```

---

## Expected Screenshots

Capture these screenshots for README, submission, or demo backup.

### Screenshot 1 — Create Mission

Show:

```text
Job description input
Extract Requirements button
```

### Screenshot 2 — Extracted Requirements

Show:

```text
5–8 extracted requirements
importance
category
interview probe
```

### Screenshot 3 — Mission Detail

Show:

```text
Requirement Source: Live Job Description
Evidence Fit score
Interview Risk score
Decision
Next Action
```

### Screenshot 4 — Evidence Fit Table

Show:

```text
Job Requirement
Candidate Evidence
Verdict
Docker Compose row
```

### Screenshot 5 — Mock Answer Feedback

Show:

```text
weak Docker answer
missing concepts
feedback
```

### Screenshot 6 — Weakness Memory / Practice Plan

Show:

```text
updated weakness memory
updated practice plan
```

### Screenshot 7 — Dashboard

Show:

```text
mission row
Evidence Fit
Interview Risk
top weakness
sync status
```

### Screenshot 8 — Lemma Sync

Show:

```text
Lemma sync completed
Created / Updated / Skipped summary
```

---

## Final Judge Pitch

HirePilot AI is not just a resume matcher.

It solves a deeper problem:

```text
Candidates often have project evidence, but they do not know whether they can defend that evidence in an interview.
```

HirePilot turns a job description into a persistent Job Mission, extracts requirements, separates Evidence Fit from Interview Risk, adapts practice after weak mock answers, and syncs structured mission artifacts into Lemma tables.

The core differentiator is:

```text
Evidence-backed fit + interview-readiness risk + adaptive practice memory
```

This makes the product useful for students, freshers, and early-career candidates preparing for real interviews.
