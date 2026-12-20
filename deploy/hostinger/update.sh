#!/bin/sh
# Redeploy when origin/main has moved. Run by cron; safe to run by hand.
set -eu
cd "$(dirname "$0")/../.."
git fetch -q origin main
new=$(git rev-parse origin/main)
[ "$new" = "$(cat .deployed 2>/dev/null || true)" ] && exit 0
git merge -q --ff-only origin/main
docker compose --env-file /root/npip.env -f deploy/hostinger/docker-compose.yml up -d --build
echo "$new" > .deployed
echo "$(date -Is) deployed $new"
