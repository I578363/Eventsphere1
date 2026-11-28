#!/bin/bash

echo "==> Running database seeds..."
python seed.py || echo "seed.py skipped (already seeded or error)"
python seed_qa.py || echo "seed_qa.py skipped (already seeded or error)"
python seed_upcoming.py || echo "seed_upcoming.py skipped (already seeded or error)"
echo "==> Starting server..."

exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}
