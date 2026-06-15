# TalentNet

TalentNet is an AI-assisted competitive talent intelligence demo.

## Current Branch

`feature/stage-8`

## Stage 0 Scope

- Backend FastAPI project skeleton.
- SQLite configuration placeholder.
- Unified API error response.
- Health check API: `GET /api/health`.
- Frontend Next.js project skeleton.
- Base layout with sidebar/topbar/content area.
- Routes:
  - `/dashboard`
  - `/companies`
  - `/candidates/[id]`
  - `/talent-pool`
  - `/browser-tasks`
  - `/analytics`
- Frontend health check against backend.

## Stage 1 Scope

- Backend SQLAlchemy models:
  - Company
  - Candidate
  - Evidence
  - CandidateScore
  - TalentPoolItem
  - Feedback
  - BrowserTask
- Seed demo data on API startup.
- APIs:
  - `GET /api/companies`
  - `GET /api/candidates`
  - `GET /api/candidates/{id}`
  - `GET /api/evidence?candidate_id=`
- Frontend dashboard company cards and high-risk candidates.
- Candidate list page.
- Candidate detail page with base profile, score summary, and evidence list.

## Stage 2 Scope

- Backend `RiskScoringService`.
- Evidence-based feature extraction and rule scoring.
- APIs:
  - `GET /api/candidates/{id}/score`
  - `POST /api/candidates/{id}/refresh-score`
- Candidate detail score card.
- Refresh score button that persists a new backend score and refreshes the page.

## Stage 3 Scope

- Backend talent pool APIs:
  - `POST /api/candidates/{id}/add-to-pool`
  - `GET /api/talent-pool`
  - `PATCH /api/talent-pool/{id}`
  - `DELETE /api/talent-pool/{id}`
- Talent pool sorting by risk score, risk level, and recommended window.
- Candidate detail add-to-pool action.
- Talent pool page with company, risk, status, and pending-feedback filters.
- Talent pool status update control.

## Stage 4 Scope

- Backend feedback APIs:
  - `POST /api/feedback`
  - `GET /api/feedback?candidate_id=`
- Supported Outcome values:
  - `contacted`
  - `no_response`
  - `rejected`
  - `not_interested`
  - `interested`
  - `in_process`
  - `offer_sent`
  - `hired`
  - `bad_prediction`
- Badcase persistence when outcome is `bad_prediction`.
- Candidate detail feedback panel and history.
- Talent pool quick feedback control.

## Stage 5 Scope

- Backend browser task APIs:
  - `POST /api/browser-tasks`
  - `GET /api/browser-tasks`
  - `GET /api/browser-tasks/{id}`
  - `POST /api/browser-tasks/{id}/cancel`
  - `POST /api/browser-tasks/{id}/confirm-evidence`
- Playwright dependency is added on the backend.
- Demo browser task service generates user-confirmable evidence drafts.
- Confirming a draft writes evidence and refreshes the candidate score.
- Frontend browser task form, status list, evidence draft display, cancel, and confirm actions.

## Stage 6 Scope

- Backend structured `LLMService`.
- APIs:
  - `POST /api/candidates/{id}/generate-summary`
  - `POST /api/candidates/{id}/generate-outreach`
- AI outputs cite saved evidence and refuse deterministic generation without evidence.
- Candidate detail AI insights panel.
- Editable outreach variants with copy action.

## Stage 7 Scope

- Backend analytics API:
  - `GET /api/analytics/summary`
- Metrics from real feedback, score, and talent-pool data:
  - High-risk view rate.
  - Pool join rate.
  - Contact rate.
  - Feedback rate.
  - Success conversion rate.
  - AI outreach adoption rate.
- Frontend analytics page with metric cards, simple trend, and feedback funnel.

## Stage 8 Scope

- Backend logging setup.
- Demo seed reset script.
- Frontend empty states and mobile navigation polish.
- Demo walkthrough.
- One-command startup scripts:
  - `start.ps1`
  - `start.sh`

## One-command Demo

Windows PowerShell:

```powershell
.\start.ps1
```

macOS/Linux/Git Bash:

```bash
./start.sh
```

Then open:

- Frontend: http://127.0.0.1:3000
- Backend health: http://127.0.0.1:8000/api/health

If port `3000` or `8000` is already in use, stop the existing local dev process first.

## Run Locally

Backend:

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open:

- Frontend: http://localhost:3000
- Backend health: http://localhost:8000/api/health
