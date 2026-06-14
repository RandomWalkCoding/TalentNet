# TalentNet

TalentNet is an AI-assisted competitive talent intelligence demo.

## Current Branch

`feature/stage-2`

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
