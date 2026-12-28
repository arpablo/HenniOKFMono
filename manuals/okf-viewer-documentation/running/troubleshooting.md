---
type: Guide
title: Troubleshooting
description: What a message means and what to do, in the browser and on the server.
tags: [troubleshooting, errors]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# When something goes wrong

Most problems have a short explanation and a short fix. Find the
message you see, and read the line next to it.

# In the browser

| What you see | What to do |
| --- | --- |
| "No library is configured" | `library.json` is missing in the data directory and `OKF_LIBRARY` names no file; set it and restart |
| "Create the first admin" says the token is missing | set `OKF_SETUP_TOKEN` and restart |
| "The token is wrong." | the setup token differs from the one of the installation |
| "Too many sign-in attempts." | wait a minute |
| signing in with a passkey fails | `OKF_URL` (or `OKF_HOST`) differs from the address in the browser |
| "You cannot sign in over this unencrypted address." | use the main address with `https://` |
| a bundle is missing | look at **Status** and **About this viewer**: the source may show an error, or a private repository lacks its token |
| `/sign-up` says that signing up is not possible | `OKF_SIGN_UP` is `off`, or no mail server is set |
| no e-mail arrives | see [When no e-mail arrives](sign-up.md#when-no-e-mail-arrives) |

# On the server

| What you see | What to do |
| --- | --- |
| `OKF_IMAGE must be set` or `OKF_HOST must be set` | the value is missing in `docker/.env`; always start Compose with `-f` |
| `network traefik-proxy ... could not be found` | the network of Traefik has another name, or does not exist yet ([Traefik](../installing/server.md#step-5-traefik)) |
| `denied` or `unauthorized` when pulling | `docker login ghcr.io` is missing, or the token lacks `read:packages` |
| `EACCES` under `/data` in the log | `chown -R 1000:1000 /srv/okf-bundle-viewer` |
| 502 just after the start | wait a few seconds |
| 502 after a minute | read `docker logs okf-bundle-viewer` |
| 404 for every address | `OKF_HOST` or the entry point of Traefik is wrong |
| a certificate error | the DNS does not point at the server yet, or the resolver name is wrong. `docker logs <traefik>` tells more |
| the build of an image stops without a reason | too little memory. Take the image of the registry, or add swap |

The log of the viewer: `docker logs -f okf-bundle-viewer`.
