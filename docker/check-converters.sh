#!/usr/bin/env bash
#
# Checks a built image of the converters before it is published: each
# converter serves its example, asks for its token, notices a change of the
# mounted folder and stops when told to; one writes a bundle into a folder.
# The workflows "Image" and "Release" call it:
#
#   docker/check-converters.sh <image>
#
# It needs Docker and curl, takes the port 3390 and removes its containers.

# Without pipefail: grep -q ends a pipe before its first command is done.
set -eu

cd "$(dirname "${BASH_SOURCE[0]}")/.."
image="${1:?Usage: docker/check-converters.sh <image>}"
work="$(mktemp -d)"
name="okf-converters-check"
list="http://127.0.0.1:3390/okf/bundles"
cleanup() {
  docker rm -f "$name" > /dev/null 2>&1 || true
  # The converter wrote the bundle as UID 1000, so only root may remove it
  # when another user runs this check, as on GitHub.
  docker run --rm --user root --entrypoint rm -v "$work:/work" "$image" -rf /work/bundle || true
  rm -rf "$work"
}
trap cleanup EXIT

ask() { curl -s -H "Authorization: Bearer only-for-this-check" "$list"; }
version() { ask | sed -n 's/.*"version":"\([0-9a-f]*\)".*/\1/p'; }

cp -R apps/obsidian-okf/example-vault "$work/obsidian"
cp -R apps/csv-okf/example-table "$work/csv"
mkdir "$work/bundle"
# mktemp gives a folder only its owner may open; the container reads as UID 1000.
chmod -R a+rX "$work" && chmod 777 "$work/bundle"

serve() { # <converter> <file that changes>
  echo "== $1"
  docker run -d --name "$name" -p 127.0.0.1:3390:3390 \
    -e OKF_PRODUCER_TOKEN=only-for-this-check -v "$work/$1:/source:ro" \
    "$image" "$1" serve --source=/source --host=0.0.0.0 --id=example --title= > /dev/null
  health=""
  for i in $(seq 1 60); do
    health=$(docker inspect -f '{{.State.Health.Status}}' "$name")
    [ "$health" = "healthy" ] && break
    sleep 1
  done
  docker logs "$name"
  echo "Health: $health"
  [ "$health" = "healthy" ]
  [ "$(curl -s -o /dev/null -w '%{http_code}' "$list")" = "401" ]
  before="$(version)"
  [ -n "$before" ] && [ "$(version)" = "$before" ]
  printf '%s' "$3" >> "$work/$1/$2"
  [ "$(version)" != "$before" ]
  # 0, not 137: it ended by itself and was not killed.
  docker stop --time 8 "$name" > /dev/null
  [ "$(docker inspect -f '{{.State.ExitCode}}' "$name")" = "0" ]
  docker rm "$name" > /dev/null
}
serve obsidian Watering.md $'\nOne more line.\n'
serve csv plants.csv $'\nCheckplant\n'

echo "== Into a folder"
docker run --rm -v "$work/csv:/source:ro" -v "$work/bundle:/target" \
  "$image" csv publish --source=/source --target=/target --id=example
grep -q '^okf_version: ' "$work/bundle/index.md"

echo "== Without a token beyond this computer, and without a converter"
if docker run --rm -v "$work/csv:/source:ro" "$image" csv serve --source=/source --host=0.0.0.0; then exit 1; fi
if docker run --rm "$image"; then exit 1; fi
docker run --rm --entrypoint git "$image" --version
echo "All good."
