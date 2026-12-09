---
type: Guide
title: Installing it
description: How to start the OKF Viewer from the source code with npm, as a developer or to look at your own bundles, how it comes as a Docker image, how to run it on your own computer with one command, how to run it on a server behind Traefik with Compose, and how the daily backup works.
tags: [installation, docker, backup, development, npm]
generated: { by: claude-code/2.1.339, at: "2026-12-09T06:55:00Z" }
---

# From the source code, with npm

For developers, and for anyone who wants to look at their own bundles
quickly, Docker is not needed. You need **Node.js 22** or newer and
**Git**. Fetch the code, install the dependencies once, and start the
viewer:

```bash
git clone https://github.com/<github-user>/<repository>.git okf-viewer
cd okf-viewer
npm ci
npm run viewer
```

It runs as a development server at `http://localhost:3382` with the
example bundles and the handbooks. It prints a token at the start; with
it you create the first admin on the page to sign in. Set
`OKF_SETUP_TOKEN` before to choose the token yourself. Ctrl+C stops it.

After `npm run viewer --` one path chooses what it shows, counted from
the folder you are in:

| Path | What the viewer shows |
| --- | --- |
| a folder with an `index.md` | this one bundle; the start page opens it |
| a folder whose subfolders are bundles | every bundle of it, as cards |
| a zip file | the bundle in it |
| a file ending in `.json` | a full [start configuration](configuration.md) with sources and folders |

```bash
npm run viewer -- examples/fina-s1        # one bundle
npm run viewer -- ../my-handbooks         # a folder of bundles
npm run viewer -- ../my-library.json      # sources and folders
```

Everything the server keeps lies in `apps/bundle-viewer/.data`: the
library, the index, accounts and comments. Start with another path, and
the library is set up anew from it; the old one is kept as
`library.previous.json`. Delete the folder to start from nothing.

For work on the code, `npm run check` runs formatting, linting, the
types and the unit tests, and `npm run test:e2e` the browser tests.

# The image

The OKF Viewer comes as a Docker image: Node 22 with Git, running as an
ordinary user on port 3000, with its
[data directory](../glossary.md#data-directory) at `/data`. A workflow
of the repository builds it after every green check and publishes it to
the container registry of GitHub.

The image brings three seeds for the library, chosen with the variable
`OKF_LIBRARY`: an empty library to which the admin adds sources, the
example bundles and handbooks from the image, or the same fetched from
GitHub. A start configuration of your own works the same way, mounted
into the container ([Configuring it](configuration.md)).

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
