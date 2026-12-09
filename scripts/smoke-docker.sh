#!/bin/sh
set -eu
export LEDGERLEAF_HUMAN_TOKEN="$(openssl rand -hex 32)"
export LEDGERLEAF_AGENT_TOKEN="$(openssl rand -hex 32)"
export COMPOSE_PROJECT_NAME=ledgerleaf-ci
trap 'docker compose down -v' EXIT
docker compose up --build -d --wait
curl --fail --silent http://127.0.0.1:3000/api/health
curl --fail --silent http://127.0.0.1:3000/ | grep -q Ledgerleaf
curl --fail --silent -H "Authorization: Bearer $LEDGERLEAF_HUMAN_TOKEN" http://127.0.0.1:3000/api/accounts | grep -q demo-card
test "$(curl --silent --output /dev/null --write-out '%{http_code}' http://127.0.0.1:3000/api/accounts)" = 401
docker compose restart
docker compose up -d --wait
curl --fail --silent -H "Authorization: Bearer $LEDGERLEAF_HUMAN_TOKEN" http://127.0.0.1:3000/api/accounts | grep -q demo-card
