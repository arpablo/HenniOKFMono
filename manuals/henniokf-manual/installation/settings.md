---
type: Reference
title: Settings
description: Every variable of the environment, the library file, and the data directory.
tags: [manual, installation, configuration, environment]
generated: { by: claude-code/2.1.337, at: "2026-12-08T21:30:00Z" }
---

# The variables of the viewer

| Variable | Meaning |
| --- | --- |
| `OKF_LIBRARY` | the library file that seeds `library.json` in the data directory on the first start; afterwards a change of the file has no effect |
| `OKF_BUNDLE` | one bundle, a directory or a zip file, in place of `OKF_LIBRARY`; the start page opens it |
| `OKF_DATA` | the data directory; `.data` beside the server by default, `/data` in the image |
| `OKF_URL` | the main address, such as `https://<subdomain>.<domain>`; passkeys are bound to its host. Behind Compose it is set from `OKF_HOST` |
| `OKF_SETUP_TOKEN` | the token that creates the first admin while there is no account; remove it afterwards |
| `OKF_SYNC_TOKEN` | the token with which a script reads the sources anew at `POST /sync` |
| `OKF_AUTH_SECRET` | the session secret, at least 32 characters; without it one is generated in the data directory |
| `OKF_SIGN_IN_LIMIT` | sign-in attempts per minute and address; 30 by default |
| `OKF_REFRESH_SECONDS` | how often the viewer looks for changed sources; 60 by default, at least 5 |
| `OKF_STYLE` | the style variant while the admin has chosen none: `okf`, `standard` or `elegant` |
| `OKF_SOURCE_...` | the token of a private Git source, named in the source; never written into the library |

# The variables of the Compose files

| Variable | Meaning |
| --- | --- |
| `OKF_IMAGE` | the image, required |
| `OKF_PULL_POLICY` | `never` for an image built on the server |
| `OKF_HOST` | `<subdomain>.<domain>`, without `https://`, required |
| `OKF_DATA_DIR` | the data directory on the server; `/srv/okf-bundle-viewer` |
| `OKF_BACKUP_DIR` | where the daily backups go; `/srv/okf-bundle-viewer-backup` |
| `TRAEFIK_NETWORK`, `TRAEFIK_ENTRYPOINT`, `TRAEFIK_CERTRESOLVER` | the names of Traefik; `traefik-proxy`, `websecure`, `letsencrypt` |
| `ACME_EMAIL` | only for the Traefik of the repository |

# The library file

A JSON file with a title, the sources and, optionally, folders:

```json
{
  "title": "Workshop Library",
  "sources": [
    { "id": "handbooks", "kind": "directory", "directory": "bundles", "layout": "collection" },
    { "id": "lamp", "kind": "zip", "file": "lamp.zip" },
    { "id": "docs", "kind": "git", "url": "https://<host>/<owner>/<repo>.git",
      "layout": "bundle", "tokenVariable": "OKF_SOURCE_DOCS" }
  ],
  "folders": [
    { "id": "machines", "name": "Machines" },
    { "id": "lamps", "name": "Lamps", "parent": "machines", "bundles": ["lamp"] }
  ]
}
```

`layout` says whether a source is one bundle (`bundle`) or a folder of
several (`collection`). The slug of a bundle, its part of the address,
comes from the name of its directory. Relative paths count from the
folder of the library file.

> [!IMPORTANT]
> The library file is only the seed. Once `library.json`
> lies in the data directory, the admin changes sources and folders in
> the browser ([Sources](../admins/sources.md),
> [Folders](../admins/folders.md)).
