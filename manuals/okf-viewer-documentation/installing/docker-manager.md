---
type: Guide
title: Docker without a terminal
description: Running the viewer in the Docker Manager of a hosting provider, by clicking instead of typing.
tags: [installation, docker, hostinger, no-terminal]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# What you need

Not everybody wants to type commands on a server. Some hosting providers
offer a Docker Manager in the browser. This page uses the one of
Hostinger as the example.

You need a VPS at Hostinger with the template **Ubuntu 24.04 with Docker
and Traefik**, and a domain that points at it with an `A` record for
`<subdomain>.<domain>`. The Traefik of the template already runs with the
network `traefik-proxy`, the entry point `websecure` and the resolver
`letsencrypt`, which are the defaults of the viewer.

# Step by step

1. In hPanel, open **VPS**, then **Docker Manager**. Create a project
   named `okf-bundle-viewer` from YAML and paste the content of
   `docker/compose.vps.yml` of the repository.
2. Enter the environment of the project.
   ```text
   OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:latest
   OKF_HOST=<subdomain>.<domain>
   OKF_SETUP_TOKEN=<a long random word>
   OKF_LIBRARY=/app/examples/library.json
   ```
   The last line starts with the examples and the documentation. Leave it
   out for an empty library.
3. **Deploy.** The log of the project ends with "There is no account yet".
4. Create [the first admin](first-admin.md), then remove `OKF_SETUP_TOKEN` and deploy again.

A private image of your own needs a
[login to the registry](choosing.md#an-image-of-your-own) once.
Type it in the **Browser terminal** of the VPS in hPanel.

# Tokens

The tokens of private sources go into the file `sources.env` beside the
Compose file of the project, in `/docker/okf-bundle-viewer/`. The browser
terminal writes one without showing it.

```bash
read -rsp "Token: " T && printf 'OKF_SOURCE_HANDBOOK=%s\n' "$T" >> /docker/okf-bundle-viewer/sources.env && chmod 600 /docker/okf-bundle-viewer/sources.env && unset T && echo ok
```

This command writes a new token for
[reading the sources from outside](../running/when-a-change-shows.md#at-once-after-a-push)
and shows it once, so that you can copy it.

```bash
T=$(openssl rand -hex 32) && touch /docker/okf-bundle-viewer/sources.env && sed -i '/^OKF_SYNC_TOKEN=/d' /docker/okf-bundle-viewer/sources.env && echo "OKF_SYNC_TOKEN=$T" >> /docker/okf-bundle-viewer/sources.env && echo "$T" && unset T
```

Press **Update** in the project afterwards. The environment of the project
could hold the tokens too, but hPanel shows them there in plain text.

# Later

The button **Update** also pulls the newest image and starts it anew, and the
data stays. The [backup](../running/backup.md) runs as a service of its own.
