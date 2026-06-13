#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/knife-roll_backend"
FRONTEND_DIR="$SCRIPT_DIR/knife-roll_frontend"
NOTIF_DIR="$SCRIPT_DIR/notifications"

cleanup() {
    echo ""
    echo "Shutting down..."
    [ -n "${BACKEND_PID:-}" ] && kill "$BACKEND_PID" 2>/dev/null
    [ -n "${NOTIF_PID:-}" ] && kill "$NOTIF_PID" 2>/dev/null
    wait 2>/dev/null
    echo "All services stopped"
}
trap cleanup EXIT INT TERM

echo "=== Knife Roll - Dev Environment ==="

# 1. Start PostgreSQL
echo "[1/5] Starting PostgreSQL..."
cd "$BACKEND_DIR"
npm run db:start > /dev/null 2>&1 || true
echo "       PostgreSQL ready"

# 2. Generate Prisma client
echo "[2/5] Generating Prisma client..."
npm run db:generate > /dev/null 2>&1
echo "       Prisma client generated"

# 3. Apply migrations
echo "[3/5] Applying migrations..."
npm run db:deploy > /dev/null 2>&1
echo "       Migrations applied"

# 4. Start Go notifications service
echo "[4/5] Starting notifications service..."
cd "$NOTIF_DIR"
go build -o notifications ./... > /dev/null 2>&1
./notifications &
NOTIF_PID=$!
echo "       Notifications service running on :4000 (PID $NOTIF_PID)"

# 5. Start backend + frontend
echo "[5/5] Starting backend + frontend..."
cd "$BACKEND_DIR"
npm run dev &
BACKEND_PID=$!
echo "       Backend running on :3001 (PID $BACKEND_PID)"

cd "$FRONTEND_DIR"
echo ""
echo "======================================="
echo "  Frontend : http://localhost:5173"
echo "  Backend  : http://localhost:3001"
echo "  Notif    : http://localhost:4000"
echo "======================================="
echo "  Press Ctrl+C to stop all services"
echo "======================================="
echo ""
npm run dev
