---
type: Guide
title: Updating the viewer
description: Getting a newer version with Docker or npm, staying on releases, and going back.
tags: [updates, docker, releases]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# What an update changes

An update replaces the program. The data directory stays where it is, so your
accounts, comments and folders survive every update. The first start of a new
version builds the search index anew.

# With Docker

This command pulls a new `latest` and replaces the container. The data stays.

```bash
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml up -d
```

In the
Docker Manager, the button "Update" does the same. With an image built on
the server, first run `git pull` and `docker/build.sh -t okf-bundle-viewer`
in the folder of the repository.

On your own computer the command is
`docker compose -f compose.local.yml up -d`.

**Staying on releases:** name a version in `docker/.env`, such as
`OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:0.1`. Then `up -d` brings the
newest `0.1.x`, and not every change of the code.

**Going back:** name an earlier tag, a version, the short commit or the date, in
`docker/.env`, such as
`OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:<commit>`, and run
`up -d` again. The page [Status](status.md) shows the version that
runs. `docker image prune` removes old images.

# With npm

Stop the viewer, then fetch the new code in its folder and start it again.

```bash
git pull
npm ci
npm run viewer
```

Start it with the same path as before, if you gave one.
