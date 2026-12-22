#!/usr/bin/env bash
# Demuestra cada regla con un caso prohibido (rechazado) y uno permitido (aceptado). Spec 001, CA-4.
set -euo pipefail
export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"
export SEMGREP_ENABLE_VERSION_CHECK=0 SEMGREP_SEND_METRICS=off
exec node "$(dirname "$(readlink -f "$0")")/probar.mjs"
