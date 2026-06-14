# Stage 1 Verification

Branch: `feature/stage-1`

## Scope

- Created backend data models:
  - Company
  - Candidate
  - Evidence
  - CandidateScore
  - TalentPoolItem
  - Feedback
  - BrowserTask
- Added automatic SQLite initialization and seed demo data.
- Added APIs:
  - `GET /api/companies`
  - `GET /api/candidates`
  - `GET /api/candidates/{id}`
  - `GET /api/evidence?candidate_id=`
- Connected frontend pages to backend APIs:
  - Dashboard company cards and high-risk alerts.
  - Candidate list.
  - Candidate detail with base info, score summary, and evidence list.

## Verification

Backend tests:

```bash
cd backend
python -m pytest
```

Result:

```text
3 passed
```

Frontend build:

```bash
cd frontend
npm run build
```

Result:

```text
Compiled successfully
```

Runtime smoke test:

```text
GET http://127.0.0.1:8000/api/companies -> 3 companies
GET http://127.0.0.1:8000/api/candidates -> 3 candidates
GET http://127.0.0.1:8000/api/candidates/cand_lin_chen -> 2 evidence items
GET http://127.0.0.1:3100/dashboard -> 200, renders OpenAI
GET http://127.0.0.1:3100/candidates/cand_lin_chen -> 200, renders evidence
```

## Notes

- Port `3000` was already occupied by a residual local Next process during verification, so the smoke test used frontend port `3100`.
- The app remains configured for the usual frontend port `3000`; use another port only when local port conflicts occur.
