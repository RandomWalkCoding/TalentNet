# Stage 2 Verification

Branch: `feature/stage-2`

## Scope

- Implemented backend `RiskScoringService`.
- Added reason-code extraction from evidence.
- Calculated:
  - `risk_score`
  - `confidence_score`
  - `risk_level`
  - `recommended_window`
- Added APIs:
  - `GET /api/candidates/{id}/score`
  - `POST /api/candidates/{id}/refresh-score`
- Added frontend `CandidateScoreCard`.
- Candidate detail page now displays score, confidence, risk label, reason codes, recommendation window, explanation, limitations, and refresh button.

## Verification

Backend tests:

```bash
cd backend
python -m pytest
```

Result:

```text
6 passed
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
GET  /api/candidates/cand_lin_chen/score -> risk_level high
POST /api/candidates/cand_lin_chen/refresh-score -> model_version rules-v1, risk_score 85
GET  /api/candidates/cand_lin_chen -> latest_score persisted
GET  /candidates/cand_lin_chen -> 200, renders refresh button and reason code label
```

## Notes

- Frontend smoke test used port `3200` to avoid possible local conflicts with previous dev servers.
- The app itself remains compatible with the default frontend port `3000`.
