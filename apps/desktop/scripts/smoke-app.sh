#!/bin/bash
# Starts a built app on an example bundle and asks the viewer for the page of
# the bundle on its socket, as the window does. macOS and Linux.
#
#   scripts/smoke-app.sh <binary of the app> <bundle>
set -euo pipefail
binary="$1"
bundle="$2"
case "$(uname -s)" in
  Darwin) home="$HOME/Library/Application Support/OKF Viewer" ;;
  *) home="${XDG_CONFIG_HOME:-$HOME/.config}/OKF Viewer" ;;
esac
socket="$home/viewer.sock"
data="$(mktemp -d)"
# The sandbox of Chromium needs settings a runner lacks; the test needs no sandbox.
OKF_DATA="$data" OKF_BUNDLE="$bundle" "$binary" --no-sandbox >"$data/app.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for _ in $(seq 1 90); do
  if [ -S "$socket" ] &&
    curl -sf --unix-socket "$socket" -H "host: app" -L "http://app/" -o "$data/page.html"; then
    if grep -q "Fina S1" "$data/page.html"; then
      echo "The app serves the bundle."
      exit 0
    fi
  fi
  sleep 1
done
echo "The app did not serve the bundle. Its log:" >&2
cat "$data/app.log" >&2
exit 1
