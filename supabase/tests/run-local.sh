#!/usr/bin/env bash
# Applies all migrations to a throwaway local PostgreSQL cluster and runs the SQL tests in this folder.
# Needs PostgreSQL 15+ server binaries (initdb, pg_ctl) and the btree_gist / pgcrypto contrib extensions.
#   bash supabase/tests/run-local.sh
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
bin="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
data="$(mktemp -d)"
port="${PG_PORT:-54329}"
run() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/bash -c "$*"; else bash -c "$*"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$data"
cleanup() { run "'$bin/pg_ctl' -D '$data' -m immediate stop" >/dev/null 2>&1 || true; rm -rf "$data"; }
trap cleanup EXIT

run "'$bin/initdb' -D '$data' -A trust -U postgres" >/dev/null
run "'$bin/pg_ctl' -D '$data' -o '-p $port -k /tmp' -l '$data/log' start" >/dev/null
psql=(psql -h /tmp -p "$port" -U postgres -v ON_ERROR_STOP=1 -q)
"${psql[@]}" -c 'create database ludi_test' postgres
"${psql[@]}" -d ludi_test -f "$here/00_supabase_shim.sql"
for f in "$root"/supabase/migrations/*.sql; do
  echo "migrate  $(basename "$f")"
  "${psql[@]}" -d ludi_test -f "$f"
done
for f in "$here"/*.test.sql; do
  echo "test     $(basename "$f")"
  "${psql[@]}" -d ludi_test -o /dev/null -f "$f" 2>&1 | sed -e 's/^psql:[^ ]* NOTICE:  /  /'
  [ "${PIPESTATUS[0]}" = 0 ] || { echo "FAILED: $(basename "$f")"; exit 1; }
done
echo "OK – all SQL tests passed"
