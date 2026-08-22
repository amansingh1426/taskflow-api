#!/usr/bin/env sh
set -eu
BASE_URL="${BASE_URL:-http://localhost:3000}"

echo "Checking health..."
curl -fsS "$BASE_URL/health"
echo
echo "Checking Swagger..."
curl -fsS -o /dev/null "$BASE_URL/docs/"
echo "Smoke test passed."
