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

if command -v lsof >/dev/null 2>&1; then
  if lsof -i :8000 >/dev/null 2>&1; then
    echo "Port 8000 is already in use. Stop the existing backend process first."
    exit 1
  fi
  if lsof -i :3000 >/dev/null 2>&1; then
    echo "Port 3000 is already in use. Stop the existing frontend process first."
    exit 1
  fi
fi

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

if command -v xdg-open >/dev/null 2>&1; then
  xdg-open http://127.0.0.1:3000 >/dev/null 2>&1 || true
elif command -v open >/dev/null 2>&1; then
  open http://127.0.0.1:3000 >/dev/null 2>&1 || true
fi

wait "$FRONTEND_PID"
