#!/usr/bin/env bash
# YOMIKURA developer tooling — install Graphify for this project.
# Official source: https://github.com/Graphify-Labs/graphify
# Official PyPI package: graphifyy (two y's), NOT graphify.
# Graphify is a local codebase analysis tool; it is not a runtime dependency.
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# uv installs Graphify into an isolated Python environment. If uv is absent,
# install it from Astral's official installer; no system Python mutation.
if ! command -v uv >/dev/null 2>&1; then
  echo "[YOMIKURA] Installing uv from astral.sh..."
  curl --fail --location --silent --show-error https://astral.sh/uv/install.sh | sh
fi

# Make the default uv tool directory visible within this shell, even if the
# current Codespaces terminal was opened before uv/Graphify was installed.
export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"

if ! command -v uv >/dev/null 2>&1; then
  echo "[YOMIKURA] uv is not available. Check the installer output." >&2
  exit 1
fi

# Pinned, reviewed release as of 2026-11-21 (Graphify is maintained separately).
# Python >=3.11.5, <3.15 required; uv can provision Python 3.12 in Codespaces.
if ! command -v graphify >/dev/null 2>&1 || ! graphify --version 2>/dev/null | grep -q '0.9.114'; then
  echo "[YOMIKURA] Installing Graphify 0.9.114 with isolated Python 3.12..."
  uv tool install --python 3.12 --reinstall 'graphifyy==0.9.114'
fi

if ! command -v graphify >/dev/null 2>&1; then
  echo "[YOMIKURA] Graphify was installed but is missing from PATH." >&2
  echo "Run: uv tool update-shell; then open a new terminal." >&2
  exit 1
fi

# Install the official project-scoped skill for spec-compliant coding agents;
# also configure VS Code Copilot Chat, as Codespaces uses VS Code in the browser.
graphify install --project --platform agents
graphify vscode install

echo "[YOMIKURA] Building a LOCAL code-only knowledge graph (no LLM/API key)..."
graphify extract . --code-only

if [[ ! -s graphify-out/graph.json ]]; then
  echo "[YOMIKURA] Graphify did not produce graphify-out/graph.json." >&2
  exit 1
fi

echo "[YOMIKURA] Graphify ready."
echo "Graph: $ROOT/graphify-out/graph.html"
echo "Query: graphify query 'What connects the authentication screens and theme provider?'"
echo "Refresh after edits: graphify update ."
