#!/usr/bin/env bash
# Levanta backend (FastAPI :8000) y frontend (Next.js :3000).
# Doble clic en Finder o ./start.command. Ctrl+C detiene ambos.

set -u

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND_PORT=8000
FRONTEND_PORT=3000

# Al abrir con doble clic el PATH puede venir recortado
export PATH="$HOME/.local/bin:$HOME/.cargo/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

kill_port() {
  local port=$1
  local pids
  pids=$(lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null)
  [ -z "$pids" ] && return

  echo "⚠️  Puerto $port ocupado (PID: $(echo $pids | tr '\n' ' ')), cerrando..."
  kill $pids 2>/dev/null
  for _ in 1 2 3 4 5; do
    sleep 1
    pids=$(lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null)
    [ -z "$pids" ] && return
  done
  kill -9 $pids 2>/dev/null
}

cleanup() {
  trap - INT TERM EXIT
  echo
  echo "🛑 Deteniendo servicios..."
  [ -n "${BACKEND_PID:-}" ] && kill "$BACKEND_PID" 2>/dev/null
  [ -n "${FRONTEND_PID:-}" ] && kill "$FRONTEND_PID" 2>/dev/null
  kill_port "$BACKEND_PORT"
  kill_port "$FRONTEND_PORT"
  exit 0
}
trap cleanup INT TERM EXIT

for cmd in uv pnpm lsof; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "❌ No se encontró '$cmd' en el PATH."
    read -r -p "Presiona Enter para salir..."
    exit 1
  fi
done

kill_port "$BACKEND_PORT"
kill_port "$FRONTEND_PORT"

# --- Backend ---
cd "$ROOT/backend" || exit 1
if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo "📝 Creado backend/.env desde .env.example (configura ADMIN_PASSWORD_HASH y JWT_SECRET para el login)"
fi
uv sync --quiet
echo "🚀 Backend en http://localhost:$BACKEND_PORT (docs en /docs)"
uv run fastapi dev app/main.py --port "$BACKEND_PORT" &
BACKEND_PID=$!

# Espera a que la API responda (el frontend la consulta al renderizar)
for _ in $(seq 1 30); do
  curl -sf "http://localhost:$BACKEND_PORT/api/health" >/dev/null && break
  sleep 1
done

# --- Frontend ---
cd "$ROOT/frontend" || exit 1
if [ ! -f .env.local ] && [ -f .env.example ]; then
  cp .env.example .env.local
  echo "📝 Creado frontend/.env.local desde .env.example"
fi
[ -d node_modules ] || pnpm install
echo "🚀 Frontend en http://localhost:$FRONTEND_PORT"
pnpm dev --port "$FRONTEND_PORT" &
FRONTEND_PID=$!

echo
echo "✅ Todo arriba. Ctrl+C para detener."
wait
