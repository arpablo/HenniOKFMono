---
type: Guide
title: Set up the repository
description: Clone the repository, install it, start the viewer and keep a branch for your work.
tags: [getting-started, installation, development]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# What you need

- **Node.js 22.18 or newer.** From this version on it runs TypeScript files
  directly, which the command lines and converters use. `node --version` shows
  what you have.
- **Git.** The tests of the Git sources call it too.
- About 3 GB of free disk space.

It works on Windows, macOS and Linux, and no compiler is needed.

# Clone and install

```bash
git clone https://github.com/arpablo/HenniOKFMono.git
cd HenniOKFMono
npm ci
```

`npm ci` installs exactly what the lock file names, for all packages and
applications at once. Unless a page says otherwise, every command in this
handbook runs in the folder `HenniOKFMono`.

# Start the viewer

```bash
npm run viewer
```

It opens the library of the examples at `http://localhost:3382`. This is the
development server of Next.js, so a page takes a moment when you open it for the
first time, and a change in the code shows at once.

Give it a path to see something else. The path leads to a bundle, a folder of
bundles, a zip file or a library file.

```bash
npm run viewer -- manuals/developer-handbook
```

On its first start the terminal prints a token for the first admin. You need an
admin only for the settings and for comments.

What the viewer keeps lies in `apps/bundle-viewer/.data`. Git ignores this
folder. When you want to begin anew, stop the viewer and delete it. Settings
that should last go into `apps/bundle-viewer/.env.local`, one `NAME=value` per
line. The page "All settings" of the bundle **OKF Viewer Documentation** names
them.

# Work on a branch

```bash
git switch -c my-change
```

The branch keeps your work apart from `main`. New versions of the viewer then
come in with a merge.

```bash
git fetch origin
git merge origin/main
npm ci
```

# Add a dependency

npm 10 comes with Node.js 22 and stops when it has to work out the tree anew. Take
npm 11 for this one command, and name the workspace that needs the package.

```bash
npx npm@11 install <package> --workspace=packages/okf-sources
```

# Where to go from here

| You want to | Go on with |
| --- | --- |
| give the viewer another look | [What a layout can change](../layouts/what-a-layout-can-change.md) |
| change what the viewer does | [How the code is organised](code-organisation.md) |
| build an application of your own | [What you build](../tutorial/what-you-build.md) |
| bring in knowledge in another format | [OKF as an interface](../converters/okf-as-an-interface.md) |
