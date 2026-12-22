---
type: Guide
title: Sources
description: Where bundles come from, Git repositories, directories and zip files, and tokens for private repositories.
tags: [admins, sources, git, tokens]
generated: { by: claude-code/2.1.353, at: "2026-12-22T18:50:00Z" }
---

# Where your bundles live

The viewer never stores a bundle of its own. It reads them from where
they already are, a folder on the server or a Git repository. A source
tells it where to look.

# Kinds of sources

| Source | Created where | Note |
| --- | --- | --- |
| Git repository | in the browser, under **Sources** | the usual case on a server; GitHub, Gitea or any host over HTTPS |
| directory | in `library.json` of the data directory | a path on the server, set by whoever runs it |
| zip file | in `library.json` of the data directory | the same |

![The sources and the form for a new Git source](../images/sources.png)

Each holds **one bundle** or a **collection**, a folder of several
bundles.

# A Git source

The gear, then **Sources**:

1. **Identifier**: a short name such as `handbook`.
2. **Address**: `https://<host>/<owner>/<repository>.git`.
3. Optionally the **branch or tag** and the **path** inside the
   repository.
4. **Layout**: one bundle or a collection.
5. For a private repository, the name of a **token variable** starting
   with `OKF_SOURCE_`, such as `OKF_SOURCE_HANDBOOK`. Never the token
   itself.

The page says whether the variable is set, never its value. Change or
delete a source on its card. A directory or zip source can only be
deleted here.

# The token of a private repository

The token needs only read access to that one repository. It goes into
the environment of the container, never into the browser:

- with a terminal: into `docker/sources.env` (from
  `docker/sources.env.example`, `chmod 600`), then `up -d`;
- with the Docker Manager: into `sources.env` beside the Compose file
  of the project ([Without a terminal](../getting-started/docker-manager.md)),
  then "Update".

# When a change shows

The viewer looks every 60 seconds (`OKF_REFRESH_SECONDS`) whether a
source changed, and builds the index anew if so. It does this in the
background. Until the new index is ready, everyone reads the last version,
so in a large library the first visitor after a change may still see the
old text. **Read now** under
**Status** reads at once ([Status and reading anew](status.md)).

Only the bundles whose files changed are read again. The others are taken
over from the last index, so a change in one bundle of a large library
shows sooner.

After a restart the viewer keeps the index it has when no source and no
extension changed. It builds the index anew after an update of the viewer.
