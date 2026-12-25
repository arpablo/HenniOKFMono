---
type: Guide
title: Sources and updates
description: Git repositories, web services, directories and zip files as sources, private repositories, how changes reach the viewer, the status page and the findings.
tags: [publishing, sources, git, sync, status]
generated: { by: claude-code/2.1.353, at: "2026-12-25T15:35:00Z" }
---

# Write where you always write

You keep your bundle where it is, in Git, in a folder, in a zip file or
behind a web service.
The viewer reads it from there and notices when it changes.

# Where your bundles come from

The viewer does not take uploads of bundles. It reads them from
**sources** and keeps reading them.

| Source | Set up where | Suits |
| --- | --- | --- |
| Git repository | in the browser, under the gear, then **Sources** | a bundle you keep writing. Every push reaches the readers |
| web service | in the browser, in the same place | notes in another format that a program turns into OKF ([Sources](../admins/sources.md)) |
| directory | in the library file or `library.json` of the data directory | a folder on the server itself |
| zip file | the same | a bundle that someone sent you |

A repository or a directory holds **one bundle** or a **collection**, a
folder with one bundle per subfolder. One repository can thus carry all your bundles.

![The sources and the form for a new Git source](../images/sources.png)

# A Git source

Under **Sources**, give

1. an identifier, such as `handbook`,
2. the address, `https://<host>/<owner>/<repository>.git`. GitHub, Gitea
   and every other host over HTTPS work,
3. optionally a branch or tag, and a path inside the repository,
4. the layout, one bundle or a collection,
5. for a private repository, the name of a token variable that starts
   with `OKF_SOURCE_`.

The token itself goes into the environment of the server, never into
the browser. It needs read access to that one repository only. The page
says whether the variable is set, never its value.

A branch or tag lets you publish on purpose. Write on `main`, and let
the viewer read a branch `published` that you move when a version is
ready.

# How changes arrive

- Every 60 seconds the viewer looks whether a source changed, and builds
  the index anew if so. `OKF_REFRESH_SECONDS` changes the interval.
- The new index is built in the background. Readers keep the last version
  until it is ready, so nobody waits for a large library.
- Only the bundles you changed are read again. A push to one of many
  bundles therefore shows sooner than a push to all of them.
- A restart keeps the index when nothing changed. After an update of the
  viewer the first visitor waits until the new index is built.
- **Read now** on the status page reads at once.
- A webhook of your Git host can read at once after each push, with the
  sync token in its header.

```bash
curl -X POST -H "Authorization: Bearer <sync-token>" https://<subdomain>.<domain>/sync
```

When fetching a source fails, the viewer keeps showing its last state
and the status page names the reason. Readers do not see an empty
library because your Git host was unreachable for a moment.

# The status page

The gear, then **Status**, shows the last read with its duration and
any failure, and the state of every source. It also lists every bundle
that has findings, the configuration without any secret, and the
version of the viewer.

![The status page](../images/status.png)

The page [Settings for the admin](../getting-started/settings.md) describes every
page behind the gear.

# Findings after a change

A push that breaks a link or a front matter shows up as a finding within
a minute. Look at the page **Findings** of the bundle after larger
changes, or let an agent check it with the tool `list_findings`
([Preparing a bundle](preparing-a-bundle.md)).
