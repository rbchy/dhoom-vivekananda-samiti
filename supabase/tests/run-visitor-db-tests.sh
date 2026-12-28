#!/usr/bin/env bash
# Visitor submissions: Holy Visits memories, Bhavadhara, disciple registration, devotees' blog and voice recordings.
# Runs after run-db-tests.sh on the same database (it needs the roles and tables that set up).
# Each SQL file runs twice, to prove it is safe to run again in Supabase.
# Usage: PGHOST=... PGUSER=... PGDATABASE=... bash supabase/tests/run-visitor-db-tests.sh
set -euo pipefail
cd "$(dirname "$0")/.."
# Stops at the first SQL error (the output is kept; only the harmless "already exists, skipping" notices are hidden)
run() {
  echo "▶ $1"
  local out status=0
  out=$(psql -v ON_ERROR_STOP=1 -q -f "$1" 2>&1) || status=$?
  printf '%s\n' "$out" | grep -v "NOTICE:  .*\(does not exist\|already exists\), skipping" | grep -v '^$' || true
  if [ "$status" -ne 0 ]; then echo "::error::$1 failed (psql exit $status)"; exit 1; fi
}
for f in visits-and-bhavadhara.sql visits-and-bhavadhara.sql disciples-and-blog.sql disciples-and-blog.sql site-feedback.sql site-feedback.sql site-visits.sql site-visits.sql; do
  run "$f"
done
status=0
out=$(psql -v ON_ERROR_STOP=1 -q -f tests/20-visitor-submissions-tests.sql 2>&1) || status=$?
printf '%s\n' "$out" | sed 's/^psql:[^ ]* NOTICE:  /  /' | grep -v '^$'
if [ "$status" -ne 0 ]; then echo "::error::visitor submission tests failed"; exit 1; fi
status=0
out=$(psql -v ON_ERROR_STOP=1 -q -f tests/21-site-feedback-tests.sql 2>&1) || status=$?
printf '%s\n' "$out" | sed 's/^psql:[^ ]* NOTICE:  /  /' | grep -v '^$'
if [ "$status" -ne 0 ]; then echo "::error::site feedback tests failed"; exit 1; fi
status=0
out=$(psql -v ON_ERROR_STOP=1 -q -f tests/22-site-visits-tests.sql 2>&1) || status=$?
printf '%s\n' "$out" | sed 's/^psql:[^ ]* NOTICE:  /  /' | grep -v '^$'
if [ "$status" -ne 0 ]; then echo "::error::site visit tests failed"; exit 1; fi
