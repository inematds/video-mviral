#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export INEMA_FILA=0 HF_HUB_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1
unset PYTHONOPTIMIZE
python3 -I -B tests/kit.py
