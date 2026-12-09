---
type: Guide
title: Quick install
description: From the source code with Node.js in four commands, for trying the viewer on your own computer with the examples, one bundle, a folder of bundles or a full configuration.
tags: [manual, installation, nodejs, development]
generated: { by: claude-code/2.1.337, at: "2026-12-09T06:15:00Z" }
---

# What you get

The viewer runs as a development server on your own computer at
`http://localhost:3382`, with the example bundles of the repository and
the three handbooks. It is meant for trying and developing, not for
serving others: for that, take [Installing with Docker](docker.md).

# What you need

- **Node.js 22 or newer**, from the website of Node.js; `node --version`
  shows the installed version.
- **Git**, to fetch the code.
- About 1 GB of free disk space for the dependencies.

# The commands

```bash
git clone https://github.com/<github-user>/<repository>.git okf-viewer
cd okf-viewer
npm ci
npm run viewer
```

Then open `http://localhost:3382`.

| Command | What it does |
| --- | --- |
| `git clone` | fetches the code into the folder `okf-viewer` |
| `npm ci` | installs the dependencies exactly as the lock file names them |
| `npm run viewer` | starts the server with the library of the examples, `examples/library.json` |

`npm run viewer` prints a **token for the first admin** at the start:
the secret word with which you create the first admin. To choose it
yourself, set `OKF_SETUP_TOKEN` before (`export OKF_SETUP_TOKEN=<word>`,
in PowerShell `$env:OKF_SETUP_TOKEN="<word>"`).

# Your own bundles: one path

After `npm run viewer --` give one path, relative to the folder you are
in. The viewer finds out what it is:

| Path | What the viewer shows |
| --- | --- |
| a bundle, a folder with an `index.md` | this bundle; the start page opens it at once |
| a folder with bundles, one per subfolder | every bundle of it, as cards on the start page |
| a zip file | the bundle in it |
| a library file, `*.json` | the full start configuration with sources and folders ([The start configuration](start-configuration.md)) |

```bash
npm run viewer -- examples/fina-s1          # one bundle
npm run viewer -- ../my-handbooks           # a folder of bundles
npm run viewer -- ../downloads/lamp.zip     # a zip file
npm run viewer -- ../my-library.json        # a full configuration
```

The same works with the variables of the environment, which the
command sets for you: `OKF_BUNDLE=<path>` for a bundle, a folder of
bundles or a zip file, `OKF_LIBRARY=<file>` for a library file, with
`npm run dev --workspace=apps/bundle-viewer`. There the paths count from
`apps/bundle-viewer`.

# Then

1. Create the first admin: [The first admin](../admins/first-admin.md).
2. Everything the server keeps lies in `apps/bundle-viewer/.data`:
   accounts, comments, the index and the library. Delete that folder to
   start afresh.
3. Stop the server with Ctrl+C.

> [!IMPORTANT]
> The path or the library file only **seeds** the library: on the first
> start it is copied to `library.json` in the data directory, and the
> admin changes sources and folders in the browser from then on. A
> change of the content of the library file therefore has no effect.
> Start with **another path** and the library is seeded anew from it; the
> old one is kept as `library.previous.json`. To take a changed library
> file, delete `apps/bundle-viewer/.data/library.json`.

# For developers

`npm run check` runs formatting, linting, the types and the unit tests,
`npm run test:e2e` the browser tests. The bundle **HenniOKFMono**
describes the code.
