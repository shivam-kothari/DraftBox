#!/usr/bin/env bash
# Run backend locally: venv + uvicorn
set -e
cd "$(dirname "$0")"

if [[ ! -d .venv ]]; then
  echo "Creating venv..."
  python3 -m venv .venv
fi
source .venv/bin/activate

if ! python -c "import uvicorn" 2>/dev/null; then
  echo "Installing dependencies (minimal set for local run)..."
  pip install --quiet --trusted-host pypi.org --trusted-host files.pythonhosted.org -r requirements-minimal.txt
fi

echo "Starting backend at http://127.0.0.1:8000"
exec python -m uvicorn server:app --reload --host 127.0.0.1 --port 8000
