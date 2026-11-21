#!/usr/bin/env bash
# Codespaces launches this each time the editor attaches.
# Do not spawn another Next.js instance when a dev server is already listening.
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if (echo >/dev/tcp/127.0.0.1/3000) >/dev/null 2>&1; then
  echo "[YOMIKURA] Port 3000 is already in use; not starting a duplicate server."
  echo "[YOMIKURA] Use the existing private port 3000 preview."
  exit 0
fi

echo "[YOMIKURA] Starting the one QA preview at http://127.0.0.1:3000"
exec npm run dev -- --hostname 0.0.0.0 --port 3000
