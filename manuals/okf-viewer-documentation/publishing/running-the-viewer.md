---
type: Guide
title: Running the viewer
description: Trying it on your own computer, running it on a server, the settings that matter for publishing, and the data directory with its backup.
tags: [publishing, installation, docker, settings, backup]
generated: { by: claude-code/2.1.353, at: "2026-12-22T15:00:00Z" }
---

# Where the viewer lives

You can try the viewer on your laptop in five minutes. For readers on
the web it needs a server with its own address. This page helps you
choose and names the settings that matter.

# Three ways to run it

| Way | For | What you need |
| --- | --- | --- |
| from the source code | trying your bundle on your own computer | Node.js 22 or newer, Git, about 1 GB of disk |
| Docker with Compose and Traefik | serving others from a server of your own | a VPS with Docker, a domain, a terminal |
| the Docker Manager of a Hostinger VPS | serving others without a terminal | a Hostinger VPS with Docker and Traefik, a domain |

The **OKF Viewer Manual**, folder Installation, has every step of each
way. `INSTALL.md` at the root of the repository is the full guide for a
server.

# Trying your bundle at home

```bash
git clone https://github.com/arpablo/HenniOKFMono.git okf-viewer
cd okf-viewer
npm ci
npm run viewer -- ../my-bundle
```

The viewer opens `http://localhost:3382`. The path can be one bundle, a
folder with one bundle per subfolder, a zip file or a library file.
This is the quickest way to see your findings before anyone else does.
It is not meant for serving others.

# On a server

The Docker image `ghcr.io/arpablo/okf-bundle-viewer` runs the
viewer on port 3000 with its data in `/data`. The Compose file
`docker/compose.vps.yml` puts it behind Traefik, which fetches the HTTPS
certificate, and adds a service for the daily backup. Before the first
start you set at least the image, the host name and a setup token.

```text
OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:latest
OKF_HOST=<subdomain>.<domain>
OKF_SETUP_TOKEN=<a long random word>
```

After the start you create the first admin with the setup token on the
page `/sign-in`, then remove the token and start again
([People and access](people-and-access.md)).

# The settings that matter for publishing

| Variable | Why a publisher cares |
| --- | --- |
| `OKF_URL` (set from `OKF_HOST` behind Compose) | the address readers use. Passkeys are bound to its host |
| `OKF_LIBRARY` or `OKF_BUNDLE` | the first library, read once at the first start. Leave it out for an empty one |
| `OKF_SETUP_TOKEN` | creates the first admin. Remove it afterwards |
| `OKF_SIGN_UP` | `off`, `approval` or `open`: whether people may create their own accounts |
| `OKF_SMTP_HOST` and its companions | e-mail. Without it there is no sign-up and no "forgot password" |
| `OKF_CAPTCHA` | a check against bots in front of the sign-up |
| `OKF_SYNC_TOKEN` | lets a webhook of your Git host read the sources at once |
| `OKF_REFRESH_SECONDS` | how often the viewer looks for changes, 60 seconds by default |
| `OKF_STYLE` | the look until an admin chooses one |
| `OKF_VISIBILITY_STRICT` | `true` keeps a new bundle with the admins until one releases it |
| `OKF_MCP_PUBLIC` | `true` lets agents read the bundles guests see through `/mcp` without a key |
| `OKF_EMBEDDING_MODEL` | switches on the semantic search for agents and readers |
| `OKF_SOURCE_...` | the token of a private Git repository |

The rate limits for signing in, comments, MCP and uploads have sensible
defaults. The manual, page "Settings", lists every variable.

# The data directory

Everything the viewer keeps lies in one data directory: the library with
its sources and folders, accounts, comments, ratings, the layouts and the
uploaded cover images. Your bundles are not in it. The index and the
fetched sources are built anew when they are missing.

The backup service of the Compose file writes an archive every 24 hours
and keeps 14 days. It lies on the same server, so copy the archives
elsewhere as well. Comments and accounts exist nowhere else.

# Updating

`docker compose ... up -d` with the tag `latest` pulls a new image and
replaces the container. The data stays. In the Docker Manager the button
"Update" does the same. The status page shows which version runs.
