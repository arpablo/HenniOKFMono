---
type: Guide
title: Converters in Docker
description: Run the converters for Obsidian and for CSV files as services beside the viewer, with a mounted folder that is converted whenever it changes.
tags: [docker, converters, admins, sources]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# What you get

Your viewer runs in Docker. Beside it runs a converter that sees one folder of
the same computer. You change a note or a row in that folder, and about a
minute later the page in the viewer has changed.

```
folder  ──  converter  ──  viewer  ──  readers
            (reads only)   (asks once a minute)
```

`compose.local.yml` and `compose.vps.yml` in the folder `docker/` of the
repository hold two such services, `obsidian` and `csv`. Both are off at first. They use
the image `ghcr.io/arpablo/okf-converters`, which runs on Intel, AMD and ARM
processors.

# Switch one on

This example shows a vault on your own computer. With `compose.vps.yml` the
steps are the same, and the folder lies on the server.

**1. Fill in `.env`,** the file beside the Compose file.

```bash
COMPOSE_PROFILES=obsidian
OKF_SOURCE_CONVERTERS=<a long random word>
OKF_OBSIDIAN_DIR=/Users/anna/Notes
OKF_OBSIDIAN_ID=garden
OKF_OBSIDIAN_TITLE=Garden notes
```

`openssl rand -hex 32` makes a good random word. It is the token between the
viewer and the converter. Write it into `.env` and not into `sources.env`,
because Compose hands it to both from there.

**2. Start.**

```bash
docker compose -f compose.local.yml up -d
docker compose -f compose.local.yml ps
```

The second command lists the converter as `healthy` once it has a bundle to
deliver.

**3. Tell the viewer once.** Sign in as an admin, open **Sources** and fill in
**New web service**.

| Field | Value |
| --- | --- |
| Identifier | `obsidian` |
| Address of the list of bundles | `http://obsidian:3390/okf/bundles` |
| Token variable | `OKF_SOURCE_CONVERTERS` |

The name in the address is the name of the service in the Compose file. The
token variable is only the name. The token itself never goes into the browser.

**4. Release the bundle.** It is visible to admins only. Look at it, then
choose who may read it under **Visibility of bundles**.

# For a table

The service `csv` works the same way.

```bash
COMPOSE_PROFILES=csv
OKF_SOURCE_CONVERTERS=<a long random word>
OKF_CSV_DIR=/Users/anna/Software
OKF_CSV_ID=software
```

The folder holds the table and, beside it, `csv-okf.json` as
[Bring in a CSV file](csv-table.md) describes. The address is
`http://csv:3390/okf/bundles`. `COMPOSE_PROFILES=obsidian,csv` starts both.

# All settings

| Variable | Default | Meaning |
| --- | --- | --- |
| `COMPOSE_PROFILES` | none | which converters run |
| `OKF_SOURCE_CONVERTERS` | none | the token. A converter without one ends with a message |
| `OKF_OBSIDIAN_DIR`, `OKF_CSV_DIR` | `./obsidian`, `./csv` | the folder. A path that does not exist stops the start with an error |
| `OKF_OBSIDIAN_ID`, `OKF_CSV_ID` | `notes`, `table` | the lasting name of the bundle. It is part of every address, so choose it once |
| `OKF_OBSIDIAN_TITLE`, `OKF_CSV_TITLE` | `Notes`, the title in `csv-okf.json` | the title of the bundle |
| `OKF_CONVERTERS_IMAGE` | `ghcr.io/arpablo/okf-converters:latest` | another version, or an image of your own |
| `OKF_CONVERTERS_PULL_POLICY` | `always` | `never` for an image you built on this computer |

What goes into the bundle is not set here. That stands in the folder itself,
in [obsidian-okf.json](obsidian-configuration.md) or `csv-okf.json`. A change
there takes effect like any other change of the folder.

# A second vault or table

One service converts one folder. For another one, put a copy with a name of its own
into a file `compose.override.yml` beside the Compose file.

```yaml
services:
  recipes:
    image: ghcr.io/arpablo/okf-converters:latest
    command:
      - obsidian
      - serve
      - --source=/source
      - --host=0.0.0.0
      - --id=recipes
      - --title=Recipes
    environment:
      OKF_PRODUCER_TOKEN: ${OKF_SOURCE_CONVERTERS}
    volumes:
      - /Users/anna/Recipes:/source:ro
    restart: unless-stopped
```

Name both files when you start, with `-f compose.local.yml -f
compose.override.yml`. On the VPS add `networks: [converters]` to the service,
so that the viewer reaches it. Its address is
`http://recipes:3390/okf/bundles`.

A converter that someone else wrote is added the same way, with its own image
and without the word `obsidian` in the command. Its author finds out how to
make one on the page "Prepare a converter for Docker" of the **OKF Viewer
Developer Handbook**.

# A repository in place of a folder

A server often has no copy of your vault. If the vault lies in a Git
repository, the converter reads it from there, and nothing has to be mounted.

```yaml
services:
  garden:
    image: ghcr.io/arpablo/okf-converters:latest
    command:
      - obsidian
      - serve
      - --source=https://<host>/<owner>/<repository>.git
      - --source-path=notes/garden
      - --source-branch=main
      - --host=0.0.0.0
      - --id=garden
      - --title=Garden notes
    environment:
      OKF_PRODUCER_TOKEN: ${OKF_SOURCE_CONVERTERS}
      OKF_PRODUCER_SOURCE_TOKEN: ${GARDEN_REPOSITORY_TOKEN}
    restart: unless-stopped
```

`--source-path` names the folder of the vault in the repository. Its file
`obsidian-okf.json` lies in this folder too. Leave the line out when the
repository is the vault. Without `--source-branch` the default branch counts.

`OKF_PRODUCER_SOURCE_TOKEN` is needed for a private repository only, and
reading is enough for it.

The converter looks at the repository whenever the viewer asks. It converts
again only after a commit that changed the folder. Several services can read
different folders of the same repository.

A table works the same way, with `csv` in place of `obsidian` and the folder
that holds the table and `csv-okf.json`.

# What the services may do

- They read the folder and cannot write into it. It is mounted read only.
- They have no port on your computer. Only the containers of this project
  reach them.
- Everyone who may sign in as an admin of the viewer sees the new bundle
  before you release it. Keep private notes out with the settings of the
  converter, not with the visibility.

# When something does not work

`docker compose -f compose.local.yml logs obsidian` shows what the converter
says. It also names every note it left out.

| What you see | Why | What helps |
| --- | --- | --- |
| "bind source path does not exist" | the folder in `.env` is wrong | correct the path. On Windows and macOS, Docker Desktop must be allowed to share it |
| the container restarts again and again, and the log says "needs a token" | `OKF_SOURCE_CONVERTERS` is empty, or stands in `sources.env` only | set it in `.env` |
| `unhealthy` | the service has nothing to deliver, such as for a mistake in `obsidian-okf.json` | read the log. The viewer keeps the last state until it is repaired |
| the log says "The source holds no folder" | `--source-path` is not in the repository, or not on this branch | compare it with the repository. Upper and lower case count |
| the log names a file with "EACCES" | the container reads as the user with the number 1000, who may not open it | on Linux, allow others to read the folder |
| the viewer says 401 | the source has no token variable, or another one | enter `OKF_SOURCE_CONVERTERS` in the source |
| the viewer says "not reachable" | the name in the address is not that of the service, or the converter does not run | compare both, and look at `ps` |

Docker shows a service as `unhealthy` and does not restart it for that. A
restart would not repair a mistake in a file. The converter tries again
whenever the viewer asks.
