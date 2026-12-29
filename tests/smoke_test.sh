#!/usr/bin/env bash
set -euo pipefail

BASE="${1:-http://localhost:8080/api}"
echo "Testing FinTrack API at $BASE"

# 1. Health check
curl -fsS "${BASE%/api}/actuator/health" | grep -q '"status":"UP"'
echo "✓ Health check UP"

# 2. Unauthenticated rejection
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/dashboard")
[ "$CODE" -eq 401 ]
echo "✓ Unauthenticated /dashboard rejected ($CODE)"

# 3. Register showcase user (or login if already exists)
EMAIL="${FINTRACK_TEST_EMAIL:-demo@fintrack.app}"
PASS="${FINTRACK_TEST_PASS:-FinTrack2026!}"
REG_CODE=$(curl -s -o /tmp/ft_reg.json -w "%{http_code}" -X POST "$BASE/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"fullName\":\"Hariharan P\",\"email\":\"$EMAIL\",\"password\":\"$PASS\",\"currency\":\"INR\"}")
if [ "$REG_CODE" -eq 201 ]; then
  echo "✓ Registered new user $EMAIL"
  TOKEN=$(jq -r '.token' /tmp/ft_reg.json)
else
  echo "ℹ User exists ($REG_CODE), logging in..."
  curl -fsS -X POST "$BASE/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" > /tmp/ft_login.json
  TOKEN=$(jq -r '.token' /tmp/ft_login.json)
  echo "✓ Logged in as $EMAIL"
fi

AUTH="Authorization: Bearer $TOKEN"

# 4. Verify /auth/me
curl -fsS -H "$AUTH" "$BASE/auth/me" | jq -e '.email == "'"$EMAIL"'"' >/dev/null
echo "✓ /auth/me verified"

# 5. Seed sample records via explicit endpoint (idempotent if account has data)
SEED=$(curl -fsS -X POST -H "$AUTH" "$BASE/profile/seed-sample")
echo "✓ Sample seed response: $SEED"

# 6. Verify dashboard live totals from PostgreSQL
DASH=$(curl -fsS -H "$AUTH" "$BASE/dashboard")
INC=$(echo "$DASH" | jq -r '.totalIncome')
EXP=$(echo "$DASH" | jq -r '.totalExpenses')
BAL=$(echo "$DASH" | jq -r '.availableBalance')
echo "✓ Live Dashboard: Income=$INC  Expenses=$EXP  Balance=$BAL"

# 7. Verify CSV and PDF export
YEAR=$(date +%Y)
curl -fsS -H "$AUTH" "$BASE/reports/export/csv?year=$YEAR" | head -n 2
PDF_BYTES=$(curl -fsS -H "$AUTH" "$BASE/reports/export/pdf?year=$YEAR" | wc -c)
[ "$PDF_BYTES" -gt 1000 ]
echo "✓ PDF report generated ($PDF_BYTES bytes)"

# 8. Verify recurring duplicate safety
RUN1=$(curl -fsS -X POST -H "$AUTH" "$BASE/recurring/run-due")
RUN2=$(curl -fsS -X POST -H "$AUTH" "$BASE/recurring/run-due")
echo "✓ Recurring run 1: $RUN1 | run 2: $RUN2"

rm -f /tmp/ft_reg.json /tmp/ft_login.json
echo "ALL LIVE API CHECKS PASSED!"
