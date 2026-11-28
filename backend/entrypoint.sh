#!/bin/bash
set -e

echo "==> Running database seeds..."
python seed.py
python seed_qa.py
python seed_upcoming.py
echo "==> Seeds complete. Starting server..."

exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}
