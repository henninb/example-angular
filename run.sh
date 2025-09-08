#!/usr/bin/env sh
set -eu

# Minimal POSIX script to run both the API server and Angular app.
# - Ensures dependencies are installed (npm install) if missing
# - Starts Express server in background
# - Starts Angular dev server in foreground

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
APP_DIR="$ROOT_DIR/payment-app"
SERVER_DIR="$ROOT_DIR/server"

need() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Error: '$1' is required but not found in PATH" >&2
    exit 1
  fi
}

need node
need npm

if [ ! -d "$APP_DIR" ] || [ ! -d "$SERVER_DIR" ]; then
  echo "Error: Expected 'payment-app/' and 'server/' directories in $ROOT_DIR" >&2
  exit 1
fi

# Helpful warnings for first-time setup
if [ ! -f "$SERVER_DIR/.env" ]; then
  echo "Warning: Missing server/.env. Copy server/.env.example and set STRIPE_SECRET_KEY (test secret)." >&2
fi

if grep -q "pk_test_replace_me" "$APP_DIR/src/environments/environment.ts" 2>/dev/null; then
  echo "Warning: Set your Stripe test publishable key in payment-app/src/environments/environment.ts" >&2
fi

install_if_needed() {
  DIR="$1"
  NAME="$2"
  if [ ! -d "$DIR/node_modules" ]; then
    echo "Installing dependencies in $NAME..."
    (cd "$DIR" && npm install)
  fi
}

install_if_needed "$SERVER_DIR" "server/"
install_if_needed "$APP_DIR" "payment-app/"

# Start the server in background
SERVER_PORT="${PORT:-4242}"
echo "Starting API server on http://localhost:$SERVER_PORT ..."
(
  cd "$SERVER_DIR"
  npm start
) &
SERVER_PID=$!

cleanup() {
  # Try to stop the background server gracefully
  if kill -0 "$SERVER_PID" >/dev/null 2>&1; then
    echo "\nStopping API server (pid $SERVER_PID) ..."
    kill "$SERVER_PID" 2>/dev/null || true
    # Give it a brief moment to terminate
    sleep 1 || true
  fi
}
trap cleanup INT TERM EXIT

# Optionally wait for server to be responsive
if command -v curl >/dev/null 2>&1; then
  i=0
  printf "Waiting for server to be ready"
  while [ $i -lt 30 ]; do
    if curl -sf "http://localhost:$SERVER_PORT/" >/dev/null 2>&1; then
      echo " - up"
      break
    fi
    i=$((i+1))
    printf "."
    sleep 1
  done
fi

# Open the browser if possible (best-effort)
URL="http://localhost:4200/"
if command -v open >/dev/null 2>&1; then
  (open "$URL" >/dev/null 2>&1 || true) &
elif command -v xdg-open >/dev/null 2>&1; then
  (xdg-open "$URL" >/dev/null 2>&1 || true) &
fi

echo "Starting Angular dev server on $URL ..."
cd "$APP_DIR"
npm start

