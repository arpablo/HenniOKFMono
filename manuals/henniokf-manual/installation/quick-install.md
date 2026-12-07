---
type: Guide
title: Quick install
description: From the source code with Node.js in five commands, for trying the viewer on your own computer or developing it.
tags: [manual, installation, nodejs, development]
generated: { by: claude-code/2.1.337, at: "2026-12-08T21:30:00Z" }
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

# The five commands

```bash
git clone https://github.com/<github-user>/<repository>.git okf-viewer
cd okf-viewer
npm ci
export OKF_SETUP_TOKEN=<a long random word>
OKF_LIBRARY=../../examples/library.json npm run dev --workspace=apps/bundle-viewer
```

Then open `http://localhost:3382`.

| Command | What it does |
| --- | --- |
| `git clone` | fetches the code into the folder `okf-viewer` |
| `npm ci` | installs the dependencies exactly as the lock file names them |
| `export OKF_SETUP_TOKEN` | the secret word with which you create the first admin |
| `OKF_LIBRARY=... npm run dev` | starts the server with the library of the examples; the path counts from `apps/bundle-viewer` |

On Windows, in PowerShell, set the variables with
`$env:OKF_SETUP_TOKEN="<word>"` and `$env:OKF_LIBRARY="../../examples/library.json"`
and then run `npm run dev --workspace=apps/bundle-viewer`.

> [!TIP]
> `OKF_BUNDLE=<path>` instead of `OKF_LIBRARY` shows exactly
> one bundle, a directory or a zip file, and opens it on the start page.

# Then

1. Create the first admin: [The first admin](../admins/first-admin.md).
2. Everything the server keeps lies in `apps/bundle-viewer/.data`.
   Delete that folder to start afresh; the library file is then read
   again.
3. Stop the server with Ctrl+C.

> [!IMPORTANT]
> `OKF_LIBRARY` is read only while the data directory
> holds no `library.json`. Afterwards the admin changes sources and
> folders in the browser.

# For developers

`npm run check` runs formatting, linting, the types and the unit tests,
`npm run test:e2e` the browser tests. The bundle **HenniOKFMono**
describes the code.
