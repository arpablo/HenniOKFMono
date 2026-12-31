#!/bin/bash
# Installs the OKF Viewer for Linux (x86-64) from the pre-release
# desktop-latest for the user alone and opens it:
#
#   curl -fsSL https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install-linux.sh | bash
#
# The AppImage goes to ~/.local/bin/okf-viewer, an entry for the menu and its
# icon to ~/.local/share. Nothing needs root.
set -euo pipefail

if [ "$(uname -s)" != "Linux" ] || [ "$(uname -m)" != "x86_64" ]; then
  echo "This script installs the app on Linux for x86-64. On macOS use install.sh, on Windows install.ps1." >&2
  exit 1
fi
release="${OKF_VIEWER_RELEASE:-https://github.com/arpablo/HenniOKFMono/releases/download/desktop-latest}"
share="${XDG_DATA_HOME:-$HOME/.local/share}"
target="$HOME/.local/bin/okf-viewer"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

echo "Downloading the OKF Viewer ..."
curl -fL --progress-bar "$release/okf-viewer-linux-x64.AppImage" -o "$work/okf-viewer"
chmod +x "$work/okf-viewer"
mkdir -p "$HOME/.local/bin" "$share/applications"
# Moved, not written over: a running app keeps its file.
mv -f "$work/okf-viewer" "$target"

# The icon lies in the AppImage; the app also runs without it.
(cd "$work" && "$target" --appimage-extract 'usr/share/icons/hicolor/*/apps/okf-viewer.png' >/dev/null 2>&1) || true
icon="$(find "$work/squashfs-root" -name okf-viewer.png -size +0 2>/dev/null | sort -V | tail -n 1 || true)"
if [ -n "$icon" ]; then
  size="$(basename "$(dirname "$(dirname "$icon")")")"
  mkdir -p "$share/icons/hicolor/$size/apps"
  cp "$icon" "$share/icons/hicolor/$size/apps/okf-viewer.png"
fi
cat >"$share/applications/okf-viewer.desktop" <<ENTRY
[Desktop Entry]
Type=Application
Name=OKF Viewer
Exec="$target" %U
Icon=okf-viewer
Categories=Office;
Terminal=false
ENTRY
echo "Installed in $target."

libraries="$(PATH="$PATH:/sbin:/usr/sbin" ldconfig -p 2>/dev/null || true)"
if [[ "$libraries" != *libfuse.so.2* ]]; then
  echo
  echo "One thing is missing: an AppImage needs FUSE 2. Install it, then open the OKF Viewer from the menu:"
  echo "  Ubuntu 24.04 and later:    sudo apt install libfuse2t64"
  echo "  Debian, older Ubuntu:      sudo apt install libfuse2"
  echo "  Fedora:                    sudo dnf install fuse-libs"
  echo "  Arch:                      sudo pacman -S fuse2"
  exit 0
fi
nohup "$target" >/dev/null 2>&1 &
echo "The OKF Viewer opens now."
