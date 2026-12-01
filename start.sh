#!/usr/bin/env bash
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
export PATH="$HOME/.nvm/versions/node/v24.23.0/bin:$PATH"
export DSH_HOME="$ROOT/.dsh"
if [[ -f "$ROOT/.runtime/secret.env" ]]; then source "$ROOT/.runtime/secret.env"; fi
cd "$ROOT"
printf '%s\n' "$$" > "$ROOT/.runtime/web.pid"
exec "$ROOT/.runtime/node_modules/.bin/dsh" --profile ost-web --host 127.0.0.1 --port 3080 --no-open "$@"
