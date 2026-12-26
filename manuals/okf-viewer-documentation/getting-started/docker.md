---
type: Guide
title: Running it with Docker
description: The Docker image, one command on your own computer, and a server on the internet behind Traefik.
tags: [installation, docker, traefik, server]
generated: { by: claude-code/2.1.358, at: "2026-12-26T13:30:00Z" }
---

# The image

When other people should read your bundles, run the viewer as a Docker
image. It is Node 22 with Git, runs as the user `node` (UID 1000) on port
3000 and keeps its data directory at `/data`. A workflow of the
repository builds it after every green check and publishes it as
`ghcr.io/arpablo/okf-bundle-viewer`, with the tags `latest`, the
short commit and the date. These follow the newest state of the code and
are built for Intel and AMD processors (`amd64`).

A release publishes the image under its version, such as `0.1.0`, and
under the first two numbers, such as `0.1`, which follows every later
`0.1.x`. These are also built for ARM (`arm64`), so they run on a Mac with
Apple silicon without emulation.

The package is public, so pulling it needs no login. An image built
from a fork of your own is private at first. For it, log in once with a
personal access token (classic) that has only the scope `read:packages`.

```bash
docker login ghcr.io -u <github-user>
```

To build the image yourself from a clone of the repository, which needs
about 4 GB of memory, run `docker/build.sh -t okf-bundle-viewer`.

The image brings three seeds for the library, chosen with `OKF_LIBRARY`.

| `OKF_LIBRARY` | The library starts with |
| --- | --- |
| `/app/seed/library.json` (the default) | nothing, the admin adds sources |
| `/app/examples/library.json` | the example bundles and the documentation, from the image |
| `/app/examples/library-github.json` | more example bundles and the documentation, fetched from two public repositories on GitHub |

# On your own computer

One command does it.

```bash
docker run -d --name okf-bundle-viewer -p 3000:3000 \
  -e OKF_URL=http://localhost:3000 \
  -e OKF_LIBRARY=/app/examples/library.json \
  -e OKF_SETUP_TOKEN=<a long random word> \
  -v okf-data:/data \
  ghcr.io/arpablo/okf-bundle-viewer:latest
```

Open `http://localhost:3000` and create the first admin, as
[Your first ten minutes](first-admin.md) shows. In place of `latest` you
can name a release. The volume `okf-data`
keeps the data across `docker stop`, `docker start` and a new container.
`OKF_URL` must be the address in the browser, because passkeys and the
session are bound to it.

Or take `okf-viewer-docker-<version>.zip` from a
[release](https://github.com/arpablo/HenniOKFMono/releases). It holds the
Compose files with the image of that release. It works the same in Docker
Desktop on Windows and macOS.

1. Unpack it and copy `local.env.example` to `.env`.
2. Set `OKF_SETUP_TOKEN` in `.env` to a long random word.
3. Run `docker compose -f compose.local.yml up -d` in that folder and open
   `http://localhost:3000`.

Only your own computer reaches this viewer. Every other
[setting](settings.md) goes into the same `.env`, or is switched on in
`compose.local.yml`, which shows them all. The command of step 3
also brings an update: it fetches a newer image and keeps the data.

With an image of your own, built in a clone of the repository with
`docker/build.sh -t okf-bundle-viewer`, set `OKF_IMAGE=okf-bundle-viewer`
and `OKF_PULL_POLICY=never`. A computer with Apple silicon needs this for
the newest state of the code, because `latest` is built for `amd64` only.
The images of the releases run on both.

# With a converter beside it

Both Compose files hold two optional services that turn an Obsidian vault or a
table in a CSV file into a bundle while you work on it. They are off
until you name them in `.env`. The bundle "Connect Your Knowledge Sources"
shows every step on its page "Converters in Docker".

# On a server on the internet

The repository brings Compose files for a server behind
[Traefik](https://traefik.io). Traefik takes the requests on ports 80 and
443 and fetches the certificate from Let's Encrypt. `INSTALL.md` at the
root of the repository has the full guide with every check. These are its
steps.

1. **The server.** Ubuntu 24.04 with Docker and Docker Compose 2.24 or
   newer. Open only the ports 22, 80 and 443.
2. **The domain.** An `A` record, and `AAAA` for IPv6, of
   `<subdomain>.<domain>` points at the server.
3. **Traefik.** If one runs already, note its network, its entry point for
   HTTPS and its certificate resolver. Otherwise start the one of the
   repository.
   ```bash
   docker network create traefik-proxy
   docker compose -f docker/compose.traefik.yml --env-file docker/.env up -d
   ```
   Its names are `traefik-proxy`, `websecure` and `letsencrypt`, and it
   needs `ACME_EMAIL` in `docker/.env`.
4. **The files.** Clone the repository to `/opt/okf-bundle-viewer`. The
   server only needs its folder `docker/`.
5. **The settings.**
   ```bash
   cd /opt/okf-bundle-viewer
   cp docker/vps.env.example docker/.env
   chmod 600 docker/.env
   nano docker/.env
   ```
   Set at least `OKF_IMAGE`, `OKF_HOST` (`<subdomain>.<domain>`) and
   `OKF_SETUP_TOKEN` (`openssl rand -hex 32`), and the three names of
   Traefik if yours differ. [Settings](settings.md) lists every variable.
6. **Start.**
   ```bash
   docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml up -d
   docker logs okf-bundle-viewer
   ```
   The log ends with "There is no account yet: create the first admin on
   the page /sign-in with the setup token."
7. **The first admin.** Create it, then remove `OKF_SETUP_TOKEN` from
   `docker/.env` and run `up -d` again.

Compose starts three services. `data-owner` hands the data directory to
UID 1000 and ends, so "Exited (0)" is right. `okf-bundle-viewer` is the
viewer. `backup` writes a daily backup, as
[Updates and backups](updates-and-backups.md) explains.

> [!WARNING]
> `docker/.env` holds the tokens. Keep it at `chmod 600`, on the server
> only, and never commit it.

# Checking

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://<subdomain>.<domain>/
curl -s -o /dev/null -w '%{http_code}\n' https://<subdomain>.<domain>/status
```

200 for `/` and 307 for `/status`, which sends a guest to sign in, mean
that everything runs. Other answers are explained in
[Troubleshooting](../admins/troubleshooting.md).
