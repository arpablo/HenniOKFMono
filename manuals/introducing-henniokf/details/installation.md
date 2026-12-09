---
type: Guide
title: Installing with Docker
description: How the OKF Viewer comes as a Docker image, how to run it on your own computer with one command, how to run it on a server behind Traefik with Compose, and how the daily backup works.
tags: [installation, docker, backup]
generated: { by: claude-code/2.1.339, at: "2026-12-09T06:15:00Z" }
---

# The image

The OKF Viewer comes as a Docker image: Node 22 with Git, running as an
ordinary user on port 3000, with its
[data directory](../glossary.md#data-directory) at `/data`. A workflow
of the repository builds it after every green check and publishes it to
the container registry of GitHub.

The image brings three seeds for the library, chosen with the variable
`OKF_LIBRARY`: an empty library to which the admin adds sources, the
example bundles and handbooks from the image, or the same fetched from
GitHub.

# On your own computer

One command starts it, with the examples and a volume that keeps the
data:

```bash
docker run -d --name okf-bundle-viewer -p 3000:3000 \
  -e OKF_URL=http://localhost:3000 \
  -e OKF_LIBRARY=/app/examples/library.json \
  -e OKF_SETUP_TOKEN=<a long random word> \
  -v okf-data:/data \
  ghcr.io/<github-user>/okf-bundle-viewer:latest
```

Open `http://localhost:3000` and create the first admin with the setup
token. `OKF_URL` must be the address in the browser, because passkeys
and the session are bound to it.

# On a server

The repository brings Compose files for a server behind
[Traefik](https://traefik.io), which receives the requests on ports 80
and 443 and fetches the certificate from Let's Encrypt. The steps, in
short:

1. A server with Docker, and a domain whose `A` record points at it.
2. Traefik, either one that runs already or the one of the repository.
3. The folder `docker/` of the repository on the server, and the
   settings in `docker/.env`: the image, the host name and the setup
   token.
4. `docker compose -f docker/compose.vps.yml up -d`.
5. Create the first admin, then remove the setup token and start again.

![The settings of the admin as tiles: users, layout, status, sources and folders](../images/settings.png)

A guide in the repository, `INSTALL.md`, describes every step with its
checks, and the handbook of the OKF Viewer also covers an installation without
a terminal.

# The backup

Compose starts the viewer together with a service `backup`. It runs once
at its start and then daily, and writes an archive of the library, the
accounts with their comments and ratings, the style variants and the
cover images of folders. The database of the accounts is copied with the
backup function of SQLite and checked. Archives are kept for 14 days, and
older ones are removed only after a backup that succeeded.

The search index and the fetched sources are not part of the backup.
The OKF Viewer builds them anew when they are missing.

# Updates

An update is a new image: pull it and start the container again. The
data directory stays.

Back to the [article](../article.md).
