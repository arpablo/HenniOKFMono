#!/usr/bin/env bash
#
# Puts together what a release on GitHub carries beside the source code: a
# zip file with the Compose files and the templates of their settings, in
# which the image is that of the release, and the head of the release notes.
# The workflow "Release" calls it:
#
#   docker/release-files.sh <version> <image> <directory>

set -euo pipefail

version="${1:?the version is missing}"
image="${2:?the image is missing}"
target="${3:?the directory is missing}"
cd "$(dirname "${BASH_SOURCE[0]}")"

name="okf-viewer-docker-$version"
mkdir -p "$target/$name"
target="$(cd "$target" && pwd)"
cp compose.local.yml local.env.example compose.vps.yml compose.traefik.yml \
  vps.env.example sources.env.example ../LICENSE "$target/$name/"

# The version in place of latest, so that the files keep to their release.
sed -i "s|ghcr\.io/arpablo/okf-bundle-viewer:latest|$image:$version|" \
  "$target/$name/compose.local.yml" "$target/$name"/{local,vps}.env.example
sed -i "s|ghcr\.io/arpablo/okf-converters:latest|${image%/*}/okf-converters:$version|" \
  "$target/$name"/compose.{local,vps}.yml
for file in compose.{local,vps}.yml; do
  grep -qF "okf-converters:$version" "$target/$name/$file"
done
for file in compose.local.yml local.env.example vps.env.example; do
  grep -qF "$image:$version" "$target/$name/$file"
done
(cd "$target" && zip -qr "$name.zip" "$name")

cat > "$target/notes.md" <<NOTES
## Installing

**With Docker Desktop** on Windows, macOS or Linux: unpack \`$name.zip\`, copy \`local.env.example\` to \`.env\`, set \`OKF_SETUP_TOKEN\` in it, and run \`docker compose -f compose.local.yml up -d\` in that folder. The viewer answers at http://localhost:3000.

**With Node.js 22 or newer**, without Docker, tested on Windows and Linux: unpack the source code below, and run \`npm ci\` and \`npm run viewer\` in it. The viewer answers at http://localhost:3382.

**On a server:** \`INSTALL.md\` in the source code, with \`compose.vps.yml\` from the zip file.

The image is \`$image:$version\`, for Intel and AMD (\`amd64\`) and for ARM such as Apple silicon (\`arm64\`).
NOTES
