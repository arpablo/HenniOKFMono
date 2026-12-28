---
type: Guide
title: Adding a Git repository
description: Connecting a repository on GitHub, Gitea or another host as a source, with a token for a private one.
tags: [sources, git, tokens]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Where your bundles live

The viewer takes no uploads. It reads bundles from where they already are
and notices when they change. A **source** tells it where to look. On a
server the usual source is a Git repository, because every push then reaches
the readers.

[Web services, directories and zip files](other-sources.md) are the
other kinds of sources.

# Adding the repository

![The sources and the form for a new Git source](../images/sources.png)

The page **Sources** behind the gear lists every source in two lines, its
name with the number of its bundles and the place it comes from. A source
that could not be read says so in red. Click a source for its bundles, the
last fetch and the reason of a failure.

The button **New Git source** below the list opens the form:

1. **Identifier**: a short name such as `handbook`.
2. **Address**: `https://<host>/<owner>/<repository>.git`.
3. Optionally the **branch or tag** and the **path** inside the
   repository.
4. **Layout**: one bundle, or a collection, which is a folder with one bundle
   per subfolder. One repository can so carry all your bundles.
5. For a private repository, the name of a **token variable** starting
   with `OKF_SOURCE_`, such as `OKF_SOURCE_HANDBOOK`. Never the token
   itself.

The details of a source say whether the variable is set, never its value.
You change or delete the source there. A directory or zip source can only
be deleted here.

A new bundle is seen by everyone as soon as the viewer has read it, unless
the viewer is strict. Set its level under **Visibility of bundles**
([Who sees what](who-sees-what.md)).

# Publishing on purpose

With a branch or a tag you decide when readers get a change. Write on `main`,
and let the viewer read a branch `published` that you move when a version is
ready.

# The token of a private source

The token needs only read access to that one repository or service. It goes
into the environment of the viewer, never into the browser.

- **With npm**, into `apps/bundle-viewer/.env.local`, as
  `OKF_SOURCE_HANDBOOK=<token>`. Then start the viewer again.
- **On a server**, into `docker/sources.env`.

  ```bash
  cd /opt/okf-bundle-viewer
  cp docker/sources.env.example docker/sources.env
  chmod 600 docker/sources.env
  nano docker/sources.env
  docker compose -f docker/compose.vps.yml up -d
  ```

- **With the Docker Manager**, into `sources.env` beside the Compose file of
  the project ([Docker without a terminal](../installing/docker-manager.md#tokens)).
