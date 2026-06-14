#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PYTHON_BIN="${PYTHON:-python}"

echo "Installing backend dependencies..."
"$PYTHON_BIN" -m pip install -r "$ROOT/backend/requirements.txt"

echo "Installing frontend dependencies..."
(cd "$ROOT/frontend" && npm install)

echo "Resetting demo seed data..."
(cd "$ROOT/backend" && "$PYTHON_BIN" -m scripts.reset_seed)

echo "Starting backend on http://127.0.0.1:8000"
(cd "$ROOT/backend" && "$PYTHON_BIN" -m uvicorn app.main:app --host 127.0.0.1 --port 8000) &
BACKEND_PID=$!

echo "Starting frontend on http://127.0.0.1:3000"
(cd "$ROOT/frontend" && npm run dev -- --hostname 127.0.0.1 --port 3000) &
FRONTEND_PID=$!

trap 'kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true' EXIT

echo "TalentNet Demo is starting."
echo "Frontend: http://127.0.0.1:3000"
echo "Backend:  http://127.0.0.1:8000/api/health"

wait "$FRONTEND_PID"
