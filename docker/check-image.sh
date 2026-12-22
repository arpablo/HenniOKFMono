#!/usr/bin/env bash
#
# Checks a built image before it is published: it starts, answers, backs up
# its data directory in both ways and starts again from the restored backup.
# The workflows "Image" and "Release" call it, on a fresh runner of GitHub:
#
#   docker/check-image.sh <image>
#
# It needs Docker, curl and sudo, leaves its containers running and takes
# the ports 3000 and 3001.

# Without pipefail: grep -q ends a pipe before its first command is done.
set -eu

cd "$(dirname "${BASH_SOURCE[0]}")/.."
image="${1:?Usage: docker/check-image.sh <image>}"
work="${RUNNER_TEMP:-$(mktemp -d)}"

echo "== Start and answer"
mkdir -p "$work/data" && sudo chown -R 1000:1000 "$work/data"
docker run -d --name okf-bundle-viewer -p 3000:3000 \
  -e OKF_LIBRARY=/app/examples/library.json \
  -v "$work/data:/data" "$image"
status=""
for i in $(seq 1 60); do
  status=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/sign-in || true)
  [ "$status" = "200" ] && break
  sleep 2
done
docker logs okf-bundle-viewer
echo "GET /sign-in: $status"
[ "$status" = "200" ]
# The start page is public. A new bundle is seen by everyone until an
# admin hides it (without OKF_VISIBILITY_STRICT), so a guest reaches it.
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/)" = "200" ]
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/bundles/fina-s1)" = "200" ]
# The backup copies the database inside the container with better-sqlite3.
docker exec -w /app okf-bundle-viewer node -e 'new (require("better-sqlite3"))(":memory:")'
# Git sources are fetched with git.
docker exec okf-bundle-viewer git --version
# An admin hides one bundle: the level of fina-s1 in visibility.json, as
# /settings/visibility writes it. A guest no longer reaches it.
docker exec -w /app okf-bundle-viewer node -e '
const D = require("better-sqlite3");
const { createHash } = require("node:crypto");
const db = new D("/data/index.sqlite", { readonly: true });
const { directory } = db.prepare("SELECT directory FROM bundle WHERE slug = ?").get("fina-s1");
const key = createHash("sha256").update(directory).digest("hex");
const levels = { version: 2, bundles: { [key]: "admin" } };
require("node:fs").writeFileSync("/data/visibility.json", JSON.stringify(levels));'
sleep 2
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/bundles/fina-s1)" = "404" ]
# The backup script runs against the container.
sudo env OKF_DATA_DIR="$work/data" BACKUP_DIR="$work/backup" docker/backup.sh

# The backup as docker/compose.vps.yml runs it, as service of its own
# beside the viewer, and its archive restored into a fresh data
# directory that a second container starts with. tests/backup.test.ts
# restores accounts, comments and replies in detail.
echo "== Back up and restore"
mkdir -p "$work/service" && sudo chown 1000:1000 "$work/service"
docker run --rm --network none -w /app --entrypoint node \
  -e OKF_DATA=/data -e BACKUP_DIR=/backup \
  -v "$work/data:/data" -v "$work/service:/backup" \
  "$image" /app/docker/backup-loop.mjs --once
archive=$(ls "$work"/service/okf-bundle-viewer-*.tar.gz)
tar -tzf "$archive"
tar -tzf "$archive" | grep -qx library.json
tar -tzf "$archive" | grep -qx visibility.json
mkdir -p "$work/restored"
tar -xzf "$archive" -C "$work/restored"
sudo chown -R 1000:1000 "$work/restored"
# The same OKF_LIBRARY as before: the restored library-seed.json names it,
# and with another one the viewer would seed the library anew.
docker run -d --name okf-bundle-viewer-restored -p 3001:3000 \
  -e OKF_LIBRARY=/app/examples/library.json \
  -v "$work/restored:/data" "$image"
status=""
for i in $(seq 1 60); do
  status=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3001/ || true)
  [ "$status" = "200" ] && break
  sleep 2
done
docker logs okf-bundle-viewer-restored
[ "$status" = "200" ]
curl -s http://localhost:3001/ | grep -q "OKF Samples"
# The hidden bundle stays hidden after the restore, the others are visible.
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3001/bundles/fina-s1)" = "404" ]
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3001/bundles/fina-s2)" = "200" ]
