---
type: Guide
title: With Docker on your own computer
description: One command or a Compose file for a viewer that only your own computer reaches.
tags: [installation, docker, compose]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# One command

```bash
docker run -d --name okf-bundle-viewer -p 3000:3000 \
  -e OKF_URL=http://localhost:3000 \
  -e OKF_LIBRARY=/app/examples/library.json \
  -e OKF_SETUP_TOKEN=<a long random word> \
  -v okf-data:/data \
  ghcr.io/arpablo/okf-bundle-viewer:latest
```

Open `http://localhost:3000` and create the first admin, as
[The first admin](first-admin.md) shows. In place of `latest` you
can name a release. A computer with Apple silicon needs one, or an image of
your own ([The Docker image](choosing.md#the-docker-image)). The volume `okf-data`
keeps the data across `docker stop`, `docker start` and a new container.
`OKF_URL` must be the address in the browser, because passkeys and the
session are bound to it.

# With a Compose file

Take `okf-viewer-docker-<version>.zip` from a
[release](https://github.com/arpablo/HenniOKFMono/releases). It holds the
Compose files with the image of that release. It works the same in Docker
Desktop on Windows and macOS.

1. Unpack it and copy `local.env.example` to `.env`.
2. Set `OKF_SETUP_TOKEN` in `.env` to a long random word.
3. Run `docker compose -f compose.local.yml up -d` in that folder and open
   `http://localhost:3000`.

Only your own computer reaches this viewer. Every other
[setting](../reference/settings.md) goes into the same `.env`, or is switched on in
`compose.local.yml`, which shows them all. The command of step 3
also brings an update: it fetches a newer image and keeps the data.

# With a converter beside it

Both Compose files hold two optional services that turn an Obsidian vault or a
table in a CSV file into a bundle while you work on it. They are off
until you name them in `.env`. The bundle "Connect Your Knowledge Sources"
shows every step on its page "Converters in Docker".
