# Installing the OKF Viewer

The installation is described in the **Admin Handbook**, one of the three
manuals of the bundle
[`manuals/okf-viewer-documentation`](manuals/okf-viewer-documentation/index.md).
Read it here in the repository, or in any running viewer that holds the
documentation. This page only leads to the right place.

## Which way?

| You want | Read |
| --- | --- |
| help with the choice | [Choosing how to run it](manuals/okf-viewer-documentation/installing/choosing.md) |
| to try it with npm | [On your own computer](manuals/okf-viewer-documentation/installing/own-computer.md) |
| Docker on your own computer | [With Docker on your own computer](manuals/okf-viewer-documentation/installing/docker-own-computer.md) |
| a VPS with Docker and Traefik | [On a server with Docker](manuals/okf-viewer-documentation/installing/server.md) |
| a VPS without a terminal | [Docker without a terminal](manuals/okf-viewer-documentation/installing/docker-manager.md) |

## After the installation

- [The first admin](manuals/okf-viewer-documentation/installing/first-admin.md)
- [The start configuration](manuals/okf-viewer-documentation/installing/start-configuration.md),
  with [one bundle in place of a library](manuals/okf-viewer-documentation/installing/start-configuration.md#one-bundle-with-docker)
- [Sign-up and e-mail](manuals/okf-viewer-documentation/running/sign-up.md)
- [Switching on the semantic search](manuals/okf-viewer-documentation/running/semantic-search.md)
- [Approving plugins](manuals/okf-viewer-documentation/running/approving-plugins.md)
- [Updating the viewer](manuals/okf-viewer-documentation/running/updates.md)
- [Backup and restore](manuals/okf-viewer-documentation/running/backup.md)
- [Reading the sources from outside](manuals/okf-viewer-documentation/running/when-a-change-shows.md#at-once-after-a-push)
- [All settings](manuals/okf-viewer-documentation/reference/settings.md)
- [Troubleshooting](manuals/okf-viewer-documentation/running/troubleshooting.md)

## The files in `docker/`

| File | What it is |
| --- | --- |
| `docker/Dockerfile` | the image of the viewer, running as the user `node` (UID 1000) on port 3000 |
| `docker/Dockerfile.converters` | the image of the converters for Obsidian and CSV files |
| `docker/build.sh` | builds the image with its version, commit and build time |
| `docker/compose.vps.yml` | the viewer on a VPS, attached to the network of Traefik |
| `docker/compose.traefik.yml` | Traefik itself, for a VPS that has none yet |
| `docker/vps.env.example` | the template of `docker/.env`, the settings of the VPS |
| `docker/sources.env.example` | the template of `docker/sources.env`, the tokens of the sources |
| `docker/backup.sh` | the backup of the data directory |
| `docker/library.json` | the empty library the image starts with |

## The workflow Sync of this repository

`.github/workflows/sync.yml` calls `/sync` of a running viewer after every
push to `main` that changes `faulty-examples/` or `manuals/`. It needs the
repository variable `OKF_SYNC_URL` (`https://<subdomain>.<domain>`) and the
secret `OKF_SYNC_TOKEN` with the same word as the viewer. Both are set on
GitHub under Settings, Secrets and variables, Actions. Without them the
workflow does nothing.
