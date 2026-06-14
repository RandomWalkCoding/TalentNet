# Stage 3 Verification

Branch: `feature/stage-3`

## Scope

- Added backend talent pool APIs:
  - `POST /api/candidates/{id}/add-to-pool`
  - `GET /api/talent-pool`
  - `PATCH /api/talent-pool/{id}`
  - `DELETE /api/talent-pool/{id}`
- Added sorting by risk level, risk score, recommended window, and added time.
- Added filters:
  - company
  - risk level
  - status
  - pending feedback
- Added frontend add-to-pool button on candidate detail page.
- Added talent pool page and status update control.

## Verification

Backend tests:

```bash
cd backend
python -m pytest
```

Result:

```text
9 passed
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
POST  /api/candidates/cand_lin_chen/add-to-pool -> candidate cand_lin_chen
PATCH /api/talent-pool/{id} -> status contacted
GET   /api/talent-pool -> first item cand_lin_chen
GET   /talent-pool -> 200, renders candidate
GET   /candidates/cand_lin_chen -> 200, renders add-to-pool button
```

## Notes

- Frontend smoke test used port `3300` to avoid local port conflicts.
- The app remains compatible with the default frontend port `3000`.
