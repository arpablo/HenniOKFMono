#!/usr/bin/env bash
#
# Backs up the data directory of the bundle viewer: what is not derived,
# as an archive with a date. The database of the accounts is copied with the
# backup function of SQLite inside the running container, without stopping
# it; a plain copy of a running database can be unusable. The index and the
# fetched sources are derived and left out: the application builds them
# anew. In the data directory the script writes only backup-state.json, the
# note from which the viewer shows the admin a failed or missing backup.
#
# Call on the VPS, for instance daily through cron:
#
#   /opt/okf-bundle-viewer/docker/backup.sh
#
# Settings through the environment, each with a default:
#
#   OKF_DATA_DIR       the data directory                    /srv/okf-bundle-viewer
#   BACKUP_DIR         where the archives go                 /srv/okf-bundle-viewer-backup
#   BACKUP_DAYS        archives are kept this many days      14
#   BACKUP_CONTAINER   the name of the running container     okf-bundle-viewer
#   BACKUP_EVERY_HOURS the time between two calls; the     24
#                      viewer reports a backup as overdue
#                      after twice that time
#   BACKUP_COPY_TO     optional: an rsync target for a second copy
#
# Exits with 0 only when the archive is complete and the database passes the
# check of SQLite.

set -euo pipefail

ROOT="${OKF_DATA_DIR:-/srv/okf-bundle-viewer}"
TARGET="${BACKUP_DIR:-/srv/okf-bundle-viewer-backup}"
DAYS="${BACKUP_DAYS:-14}"
CONTAINER="${BACKUP_CONTAINER:-okf-bundle-viewer}"
HOURS="${BACKUP_EVERY_HOURS:-24}"
COPY_TO="${BACKUP_COPY_TO:-}"

# What is not derived in the data directory, and the databases in it.
# Whatever is missing is skipped. docker/backup-loop.mjs has the same lists;
# tests/backup.test.ts compares them.
PARTS=(
  library.json
  library-seed.json
  visibility.json
  access.json
  featured.json
  visits.json
  extensions.json
  display.json
  vocabulary.json
  rules.json
  print.json
  users
  styles
  folder-images
  plugin-releases
)
DATABASES=(users/users.sqlite plugin-releases/store.sqlite)

report() { printf '%s backup: %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }
reason="the script stopped with an error, see its log"
fail() { reason="$*"; report "ERROR: $*"; exit 1; }

# Notes the result for the viewer, as docker/backup-loop.mjs does. A note
# that cannot be written never makes a backup fail.
note() {
  local file="$ROOT/backup-state.json" at ok=true error=null last
  at="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  last="\"$at\""
  if [ "$1" -ne 0 ]; then
    ok=false
    error="\"$(printf '%s' "$reason" | tr -d '"\\' | tr -d '[:cntrl:]')\""
    last="$(sed -n 's/.*"lastSuccess": *\("[^"]*"\).*/\1/p' "$file" 2>/dev/null || true)"
  fi
  { printf '{"at":"%s","ok":%s,"error":%s,"lastSuccess":%s,"everyHours":%s}\n' \
      "$at" "$ok" "$error" "${last:-null}" "$HOURS" >"$file.new" \
      && chmod 644 "$file.new" && mv -f "$file.new" "$file"; } 2>/dev/null \
    || report "the result could not be noted"
}
finish() {
  local status=$?
  rm -rf "$@"
  note "$status"
}

[ -d "$ROOT" ] || fail "no data directory at $ROOT"
[[ "$HOURS" =~ ^[1-9][0-9]*$ ]] || fail "BACKUP_EVERY_HOURS is not a number of at least 1"
trap 'finish' EXIT
[[ "$DAYS" =~ ^[0-9]+$ ]] || fail "BACKUP_DAYS is not a number"

stamp="$(date -u +%Y-%m-%dT%H%M%SZ)"
snapshot=".backup-$stamp"
mkdir -p "$TARGET"
archive="$TARGET/okf-bundle-viewer-$stamp.tar"
trap 'finish "${ROOT:?}/$snapshot" "$archive"' EXIT

# The copies lie briefly in the data directory, because the container and
# the VPS both see it; they are removed afterwards.
SNAPSHOT='
const D = require("better-sqlite3");
const fs = require("node:fs");
const path = require("node:path");
const [root, snapshot, ...files] = process.argv.slice(1);
(async () => {
  for (const file of files) {
    const source = path.join(root, file);
    if (!fs.existsSync(source)) continue;
    const target = path.join(root, snapshot, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const db = new D(source, { readonly: true, fileMustExist: true });
    await db.backup(target);
    db.close();
    const copy = new D(target, { readonly: true });
    const result = copy.pragma("integrity_check", { simple: true });
    copy.close();
    if (result !== "ok") throw new Error(file + ": " + result);
    console.log(file);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
'

report "copying databases"
docker exec -w /app "$CONTAINER" node -e "$SNAPSHOT" /data "$snapshot" "${DATABASES[@]}" \
  || fail "copying the databases in container $CONTAINER failed"

present=()
for p in "${PARTS[@]}"; do [ -e "$ROOT/$p" ] && present+=("$p"); done
[ "${#present[@]}" -gt 0 ] || fail "nothing to back up under $ROOT"

report "creating archive: ${present[*]}"
tar -cf "$archive" -C "$ROOT" \
  --exclude='*.sqlite' --exclude='*.sqlite-wal' --exclude='*.sqlite-shm' --exclude='*.sqlite-journal' \
  "${present[@]}"
for file in "${DATABASES[@]}"; do
  if [ -f "$ROOT/$snapshot/$file" ]; then
    tar -rf "$archive" -C "$ROOT/$snapshot" "$file"
  fi
done
gzip -9 "$archive"
archive="$archive.gz"
tar -tzf "$archive" >/dev/null || fail "the archive is not readable"
trap 'finish "${ROOT:?}/$snapshot"' EXIT
report "done: $archive ($(du -h "$archive" | cut -f1))"

find "$TARGET" -maxdepth 1 -name 'okf-bundle-viewer-*.tar.gz' -mtime +"$DAYS" -print -delete \
  | while read -r old; do report "removed: $old"; done

if [ -n "$COPY_TO" ]; then
  report "copying to $COPY_TO"
  rsync -a "$archive" "$COPY_TO" || fail "copy to $COPY_TO failed"
fi
