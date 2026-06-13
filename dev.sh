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
echo "[1/6] Starting PostgreSQL..."
cd "$BACKEND_DIR"
npm run db:start > /dev/null 2>&1 || true
echo "       PostgreSQL ready"

# 2. Generate Prisma client
echo "[2/6] Generating Prisma client..."
npm run db:generate > /dev/null 2>&1
echo "       Prisma client generated"

# 3. Apply migrations
echo "[3/6] Applying migrations..."
npm run db:deploy > /dev/null 2>&1
echo "       Migrations applied"

# 4. Seed database
echo "[4/6] Seeding database..."
npm run db:seed 2>&1 || echo "       (seed skipped — may already exist)"
echo "       Database seeded"

# 5. Start Go notifications service
echo "[5/6] Starting notifications service..."
cd "$NOTIF_DIR"
go build -o notifications ./... > /dev/null 2>&1
./notifications &
NOTIF_PID=$!
echo "       Notifications service running on :4000 (PID $NOTIF_PID)"

# 6. Start backend + frontend
echo "[6/6] Starting backend + frontend..."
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
echo "  Login: admin@kniferoll.com"
echo "  Password: \${DEFAULT_PASSWORD} (see .env.development)"
echo "======================================="
echo "  Press Ctrl+C to stop all services"
echo "======================================="
echo ""
npm run dev
