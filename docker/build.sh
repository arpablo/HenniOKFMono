#!/usr/bin/env bash
#
# Builds the image of an application and gives it its version: the commit
# and the build time, which /status shows. Call from any directory; every
# argument goes on to `docker buildx build`:
#
#   docker/build.sh -t okf-bundle-library
#   docker/build.sh --build-arg APP=bundle-viewer -t okf-bundle-viewer
#
# With uncommitted changes the commit carries the suffix "+dirty". The
# script checks nothing: run `npm run check` and `npm run test:e2e` first.

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

commit="$(git rev-parse --short HEAD 2>/dev/null || true)"
if [ -n "${commit}" ] && [ -n "$(git status --porcelain 2>/dev/null)" ]; then
  commit="${commit}+dirty"
fi
built_at="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

echo "Building from ${commit:-an unknown state}, ${built_at}" >&2

exec docker buildx build \
  --file docker/Dockerfile \
  --build-arg "COMMIT=${commit}" \
  --build-arg "BUILT_AT=${built_at}" \
  "$@" \
  .
