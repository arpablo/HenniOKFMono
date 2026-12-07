---
type: Guide
title: "Without a terminal: the Docker Manager"
description: Installing on a Hostinger VPS in the control panel alone.
tags: [manual, installation, docker, hostinger]
generated: { by: claude-code/2.1.337, at: "2026-12-08T21:30:00Z" }
---

# What you need

A VPS at Hostinger with the template **Ubuntu 24.04 with Docker and
Traefik**, and a domain pointed at it (an `A` record for
`<subdomain>.<domain>`). Traefik of the template already runs with the
network `traefik-proxy`, the entry point `websecure` and the resolver
`letsencrypt`, the defaults of the viewer.

# Step by step

1. While the image is private, log in to the registry once, in the
   **Browser terminal** of the VPS in hPanel:
   `docker login ghcr.io -u <github-user>`, with a classic token that has
   only `read:packages`. A public image needs no login.
2. In hPanel, **VPS → Docker Manager**, create a project named
   `okf-bundle-viewer` from YAML and paste the content of
   `docker/compose.vps.yml` of the repository.
3. Enter the environment of the project:

   ```text
   OKF_IMAGE=ghcr.io/<github-user>/okf-bundle-viewer:latest
   OKF_HOST=<subdomain>.<domain>
   OKF_SETUP_TOKEN=<a long random word>
   OKF_LIBRARY=/app/examples/library.json
   ```

   The last line starts with the examples and the handbooks; leave it out
   for an empty library.
4. **Deploy.** The log of the project ends with "There is no account
   yet".
5. Create the first admin ([The first admin](../admins/first-admin.md)),
   then remove `OKF_SETUP_TOKEN` and deploy again.

# Later

- **Update:** the button "Update" of the project pulls the newest image
  and starts it anew; the data stays.
- **Tokens of Git sources** go into `sources.env` beside the Compose file
  of the project, in `/docker/okf-bundle-viewer/`. The browser terminal
  writes one without showing it:

  ```bash
  read -rsp "Token: " T && printf 'OKF_SOURCE_HANDBOOK=%s\n' "$T" >> /docker/okf-bundle-viewer/sources.env && chmod 600 /docker/okf-bundle-viewer/sources.env && unset T && echo ok
  ```

  Then "Update" the project.
- **The backup** runs as a service of its own and needs no terminal.

> [!WARNING]
> A browser may fill in a password saved for another
> subdomain of the same domain. Type the password of the first admin
> yourself, and sign out and in once before removing the setup token.
