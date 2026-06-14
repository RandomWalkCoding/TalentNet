# Stage 4 Verification

Branch: `feature/stage-4`

## Scope

- Added backend feedback APIs:
  - `POST /api/feedback`
  - `GET /api/feedback?candidate_id=`
- Added `Badcase` model.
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
- When outcome is `bad_prediction`, backend writes a badcase record.
- Feedback updates candidate follow status and talent pool status.
- Added candidate detail feedback panel and feedback history.
- Added talent pool quick feedback control.

## Verification

Backend tests:

```bash
cd backend
python -m pytest
```

Result:

```text
12 passed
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
POST /api/feedback -> outcome interested
GET  /api/feedback?candidate_id=cand_lin_chen -> 1 item
GET  /api/talent-pool -> pool status contacted
GET  /candidates/cand_lin_chen -> 200, renders feedback panel
GET  /talent-pool -> 200, renders quick feedback control
```

## Notes

- Frontend smoke test used port `3400` to avoid local port conflicts.
- The app remains compatible with the default frontend port `3000`.
