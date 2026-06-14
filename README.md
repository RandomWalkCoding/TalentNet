# TalentNet

TalentNet is an AI-assisted competitive talent intelligence demo.

## Current Branch

`feature/stage-0`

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
