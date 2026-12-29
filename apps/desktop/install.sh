#!/bin/bash
# Installs the OKF Viewer for macOS from the pre-release desktop-latest into
# /Applications and opens it:
#
#   curl -fsSL https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install.sh | bash
#
# The app has an ad-hoc signature only. A file that curl downloads carries no
# mark of a download (the attribute com.apple.quarantine), so macOS opens the
# app without asking. Nothing of the protection of macOS is switched off.
set -euo pipefail

if [ "$(uname -s)" != "Darwin" ]; then
  echo "This script installs the app on macOS. For Linux, download okf-viewer-linux-x64.AppImage" >&2
  echo "from the pre-release desktop-latest; on Windows use install.ps1." >&2
  exit 1
fi
case "$(uname -m)" in
  arm64) arch=arm64 ;;
  *) arch=x64 ;;
esac
release="${OKF_VIEWER_RELEASE:-https://github.com/arpablo/HenniOKFMono/releases/download/desktop-latest}"
target="/Applications/OKF Viewer.app"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

echo "Downloading the OKF Viewer for $arch ..."
curl -fL --progress-bar "$release/okf-viewer-mac-$arch.zip" -o "$work/app.zip"
ditto -x -k "$work/app.zip" "$work"
if [ ! -d "$work/OKF Viewer.app" ]; then
  echo "The download holds no OKF Viewer.app." >&2
  exit 1
fi
codesign --verify --deep --strict "$work/OKF Viewer.app"

# A running app is closed before it is replaced.
if pgrep -xq "OKF Viewer"; then
  osascript -e 'tell application "OKF Viewer" to quit' >/dev/null 2>&1 || true
  sleep 2
fi
rm -rf "$target"
ditto "$work/OKF Viewer.app" "$target"
echo "Installed in $target."
open "$target"
