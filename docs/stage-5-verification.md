# Stage 5 Verification

Branch: `feature/stage-5`

## Scope

- Added backend browser task APIs:
  - `POST /api/browser-tasks`
  - `GET /api/browser-tasks`
  - `GET /api/browser-tasks/{id}`
  - `POST /api/browser-tasks/{id}/cancel`
  - `POST /api/browser-tasks/{id}/confirm-evidence`
- Added Playwright as a backend dependency.
- Implemented Demo browser task service:
  - Creates a task.
  - Moves task to `waiting_user`.
  - Generates a user-confirmable evidence draft.
  - Confirms evidence into the evidence table.
  - Refreshes candidate score after evidence confirmation.
- Added frontend browser task page:
  - Task creation form.
  - Task status display.
  - Evidence draft display.
  - Confirm and cancel controls.
  - Demo compliance notice.

## Verification

Backend tests:

```bash
cd backend
python -m pytest
```

Result:

```text
15 passed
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
POST /api/browser-tasks -> status waiting_user, draft source linkedin_visible
GET  /api/browser-tasks -> returns tasks
POST /api/browser-tasks/{id}/confirm-evidence -> source linkedin_visible
GET  /api/evidence?candidate_id=cand_lin_chen -> evidence count increased
GET  /api/candidates/cand_lin_chen/score -> model_version rules-v1
GET  /browser-tasks -> 200, renders compliance notice and task
```

## Notes

- Playwright Python package is installed, but the Stage 5 smoke test does not require downloading browser binaries.
- Demo mode deliberately does not batch scrape, bypass captcha, or save passwords.
- Frontend smoke test used port `3500` to avoid local port conflicts.
