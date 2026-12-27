---
type: Guide
title: Sources
description: Where bundles come from, Git repositories, web services, directories and zip files, and the tokens for them.
tags: [admins, sources, git, tokens]
generated: { by: claude-code/2.1.358, at: "2026-12-27T10:00:00Z" }
---

# Where your bundles live

The viewer never stores a bundle of its own. It reads them from where
they already are, a folder on the server, a Git repository or a web
service. A source tells it where to look.

# Kinds of sources

| Source | Created where | Note |
| --- | --- | --- |
| Git repository | in the browser, under **Sources** | the usual case on a server; GitHub, Gitea or any host over HTTPS |
| web service | in the browser, under **Sources** | a program that turns notes in another format into OKF and delivers them over HTTP |
| directory | in `library.json` of the data directory | a path on the server, set by whoever runs it |
| zip file | in `library.json` of the data directory | the same |

![The sources and the form for a new Git source](../images/sources.png)

A repository and a directory hold **one bundle** or a **collection**, a
folder of several bundles. A zip file holds one bundle, and a web service
names each of its bundles itself.

# A Git source

The page **Sources** behind the gear lists every source in two lines, its
name with the number of its bundles and the place it comes from. A source
that could not be read says so in red. Click a source for its bundles, the
last fetch and the reason of a failure.

The button **New Git source** below the list opens the form:

1. **Identifier**: a short name such as `handbook`.
2. **Address**: `https://<host>/<owner>/<repository>.git`.
3. Optionally the **branch or tag** and the **path** inside the
   repository.
4. **Layout**: one bundle or a collection.
5. For a private repository, the name of a **token variable** starting
   with `OKF_SOURCE_`, such as `OKF_SOURCE_HANDBOOK`. Never the token
   itself.

The details of a source say whether the variable is set, never its value.
You change or delete the source there. A directory or zip source can only
be deleted here.

# A web service

A web service lists its bundles with a version for each and delivers them
over HTTP, as zip files or file by file. The program behind it may turn
any other format into OKF, such as a folder of notes. The viewer then
shows the result like every other bundle.

Under **Sources**, the button **New web service** opens a form that takes

1. an **identifier**, such as `notes`,
2. the **address of the list of bundles**, such as
   `https://<subdomain>.<domain>/okf/bundles`,
3. if the service asks for one, the name of a **token variable** that
   starts with `OKF_SOURCE_`. The viewer sends the token as
   `Authorization: Bearer <token>`.

**A new bundle of a web service is seen by the admins only**, because the
service adds bundles without asking you. Release it under **Visibility of
bundles** ([Who sees what](who-sees-what.md)).

The viewer fetches only the bundles whose version changed, and of a
bundle delivered file by file only the changed files. When the service
does not answer, or one bundle is faulty, everyone keeps reading the last
state. **Status** then names the reason. A bundle that leaves the list
leaves the library.

A service must stay on one address. The viewer follows no redirect and
fetches nothing from another server, so that the token reaches nobody
else. These limits hold for each service.

| What | Limit |
| --- | --- |
| bundles | 100 |
| one bundle, unpacked | 512 MB and 20,000 files |
| all bundles together, unpacked | 2 GB |
| the list of bundles | 1 MB, within 10 seconds |
| fetching everything that changed | 5 minutes |

You can check a service before you add it. In a copy of the source code,
with Node.js 22.18 or newer, this command reads it as the viewer would:

```bash
npm run check-source -- https://<subdomain>.<domain>/okf/bundles
```

It lists the findings of every bundle. It also fetches everything twice and
names a bundle whose version changes without its content, or the other way
round. For a service with a token, put the token into a variable such as
`OKF_SOURCE_NOTES` and add `--token-variable OKF_SOURCE_NOTES`.

Does the program run on the same server as the viewer? Then it can write
its bundles into a folder, and a directory source reads them.

# The token of a private source

The token needs only read access to that one repository or service. It goes into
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
