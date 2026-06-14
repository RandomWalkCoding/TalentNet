# Stage 0 Verification

Branch: `feature/stage-0`

## Scope

- Backend FastAPI skeleton.
- SQLite configuration placeholder.
- Unified error response structure.
- `GET /api/health`.
- Frontend Next.js skeleton.
- Base shell with sidebar, topbar, and content area.
- Routes required by stage 0.
- Frontend dashboard calls backend health endpoint.

## Verification

Backend tests:

```bash
cd backend
python -m pytest
```

Result:

```text
1 passed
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
GET http://127.0.0.1:8000/api/health -> 200, status ok
GET http://127.0.0.1:3000/dashboard -> 200, renders TalentNet
```

## Notes

- Frontend uses system font stack instead of `next/font/google` so local/offline builds do not depend on Google Fonts.
- PowerShell blocks `npm.ps1` in this environment; use `npm.cmd`.
