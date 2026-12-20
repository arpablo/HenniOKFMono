---
type: Guide
title: Docker without a terminal
description: Running the viewer in the Docker Manager of a hosting provider, by clicking instead of typing.
tags: [installation, docker, hostinger, no-terminal]
generated: { by: claude-code/2.1.353, at: "2026-12-20T11:00:00Z" }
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

1. The image is public and needs no login. Only for a private image
   built from a fork of your own, log in to the registry once in the
   **Browser terminal** of the VPS in hPanel, with
   `docker login ghcr.io -u <github-user>` and a classic token that has
   only `read:packages`.
2. In hPanel, open **VPS**, then **Docker Manager**. Create a project
   named `okf-bundle-viewer` from YAML and paste the content of
   `docker/compose.vps.yml` of the repository.
3. Enter the environment of the project.
   ```text
   OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:latest
   OKF_HOST=<subdomain>.<domain>
   OKF_SETUP_TOKEN=<a long random word>
   OKF_LIBRARY=/app/examples/library.json
   ```
   The last line starts with the examples and the documentation. Leave it
   out for an empty library.
4. **Deploy.** The log of the project ends with "There is no account yet".
5. Create the first admin as [Your first ten minutes](first-admin.md)
   shows, then remove `OKF_SETUP_TOKEN` and deploy again.

# Later

- **Updates.** The button **Update** of the project pulls the newest image
  and starts it anew. The data stays.
- **Tokens of Git sources** go into `sources.env` beside the Compose file
  of the project, in `/docker/okf-bundle-viewer/`. The browser terminal
  writes one without showing it.
  ```bash
  read -rsp "Token: " T && printf 'OKF_SOURCE_HANDBOOK=%s\n' "$T" >> /docker/okf-bundle-viewer/sources.env && chmod 600 /docker/okf-bundle-viewer/sources.env && unset T && echo ok
  ```
  Then update the project.
- **The backup** runs as a service of its own and needs no terminal.

> [!WARNING]
> A browser may fill in a password it saved for another subdomain of the
> same domain. Type the password of the first admin yourself, and sign out
> and in once before you remove the setup token.
