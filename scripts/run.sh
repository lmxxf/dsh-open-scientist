#!/usr/bin/env bash
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
export PATH="$HOME/.nvm/versions/node/v24.23.0/bin:$PATH"
export DSH_HOME="$ROOT/.dsh"
if [[ -f "$ROOT/.runtime/secret.env" ]]; then source "$ROOT/.runtime/secret.env"; fi
cd "$ROOT"
: "${DEEPSEEK_API_KEY:?Set DEEPSEEK_API_KEY before running}"
mkdir -p artifacts
python3 scripts/balance.py artifacts/balance-before.json
"$ROOT/.runtime/node_modules/.bin/dsh" --profile ost-headless --json --permission-mode workspace-write --approval-policy never 'Call ost_run_experiment exactly once with task examples/toy_ridge_ood, fastDemo true, background false. Wait for the full six-stage result; if it fails report the actual error without retries.' | tee artifacts/headless-run.jsonl
python3 scripts/balance.py artifacts/balance-after.json
