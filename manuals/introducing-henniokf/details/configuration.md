---
type: Guide
title: Configuring it
description: What can be configured in the OKF Viewer - the start configuration with its title, sources and folders, one path in its place, the variables of the environment, and what the admin changes later in the browser.
tags: [configuration, sources, folders, installation]
generated: { by: claude-code/2.1.339, at: "2026-12-09T06:55:00Z" }
---

# Three places

The OKF Viewer is configured in three places, each for its own kind of
setting:

| Where | What | When |
| --- | --- | --- |
| the **start configuration**, a JSON file, or one path | the [library](../glossary.md#library): title, sources and folders | once, at the first start |
| **variables of the environment** | how the instance runs: its address, tokens, the data directory, timings | at every start |
| the **settings in the browser**, for the [admin](../glossary.md#admin) | accounts, sources, folders, the look | any time |

# The start configuration

A JSON file with up to three fields:

| Field | Meaning |
| --- | --- |
| `title` | the name on the start page and in the tab of the browser; "OKF Viewer" without it |
| `sources` | where the bundles come from, a list; required |
| `folders` | how the bundles are sorted, a list; optional |

A [source](../glossary.md#source) has an `id` and a `kind`: a
`directory` on the server, a `zip` file, or a `git` repository. A
directory or a repository holds one bundle (`"layout": "bundle"`) or one
bundle per subfolder (`"layout": "collection"`). A Git source may name a
branch (`ref`) and a subfolder (`path`). The token of a private
repository never stands in the file: the source names a variable that
starts with `OKF_SOURCE_`, and only the server knows its value.

A [folder](../glossary.md#folder) has a `name`, optionally a cover
`image`, and the list `bundles` with the names of the bundles in it,
which are the names of their folders. Subfolders stand in `folders`,
up to three levels. The `id`, the part of the address of a folder, may be
left out; it then comes from the name.

```json
{
  "title": "Workshop library",
  "sources": [
    { "id": "machines", "kind": "directory", "directory": "bundles", "layout": "collection" },
    { "id": "lamp", "kind": "zip", "file": "lamp.zip" },
    { "id": "manuals", "kind": "git", "url": "https://<host>/<owner>/<repo>.git",
      "path": "manuals", "layout": "collection", "tokenVariable": "OKF_SOURCE_MANUALS" }
  ],
  "folders": [
    {
      "name": "Workshop",
      "image": "covers/workshop.jpg",
      "folders": [
        { "name": "Espresso machines", "bundles": ["fina-s1", "fina-s2"] },
        { "name": "Lighting", "bundles": ["lamp"] }
      ]
    },
    { "name": "Handbooks", "bundles": ["handbook"] }
  ]
}
```

Relative paths count from the folder of the file. A bundle may stand in
several folders or in none; one in no folder shows on the start page as
a card of its own. The viewer never refuses the file for one faulty
entry: it leaves that entry out and names the reason on the page about
the viewer.

**One path instead.** For a quick look a path is enough: a bundle, a
folder of bundles or a zip file. It makes a library with that one source
and no folders ([Installing it](installation.md)).

**Only a seed.** At the first start the viewer copies the start
configuration into its [data directory](../glossary.md#data-directory),
and from then on the admin changes the library in the browser. A
different file or path given later sets the library up anew and keeps
the old one beside it.

# The variables of the environment

| Variable | Meaning |
| --- | --- |
| `OKF_LIBRARY` | the start configuration, a JSON file |
| `OKF_BUNDLE` | one path in its place: a bundle, a folder of bundles or a zip file |
| `OKF_DATA` | the data directory |
| `OKF_URL` | the address of the instance, such as `https://<subdomain>.<domain>`; passkeys are bound to it |
| `OKF_SETUP_TOKEN` | the token that creates the first admin; removed afterwards |
| `OKF_AUTH_SECRET` | the secret of the sessions; generated when missing |
| `OKF_REFRESH_SECONDS` | how often the sources are looked at; 60 by default |
| `OKF_SYNC_TOKEN` | lets a script ask for a new reading of the sources |
| `OKF_SIGN_IN_LIMIT` | sign-in attempts per minute and address; 30 by default |
| `OKF_STYLE` | the look while the admin has chosen none: `okf`, `standard` or `elegant` |
| `OKF_SOURCE_...` | the token of a private Git source |

With `npm run viewer` the command sets `OKF_LIBRARY` or `OKF_BUNDLE`
from its path. In Docker they are passed with `-e` or written into the
file of the settings of Compose.

# In the browser

The admin's settings change what the start configuration began and
more: accounts and API keys, the Git sources, the folders with their
cover images and bundles, and the [style variant](../glossary.md#style-variant)
for everyone. The status page shows when the sources were last read and
reads them anew on request.

Back to the [article](../article.md).
