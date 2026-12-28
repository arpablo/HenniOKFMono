---
type: Guide
title: On your own computer
description: The quick way from the source code with npm, to try the viewer or to look at your own bundles.
tags: [installation, npm, quick-start]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# What you get

The viewer runs on your own computer at `http://localhost:3382`, with
the example bundles and this documentation. It is the right way to try
it, to develop a bundle, or to work on the code. To serve other people,
take [Docker](choosing.md) instead.

# What you need

- **Node.js 22 or newer**. `node --version` shows what you have.
- **Git**, to fetch the code, and for sources that lie on GitHub or
  another Git server.
- About 3 GB of free disk space.

It runs on Windows, macOS and Linux, and no compiler is needed. Every
release is tested on Windows and Linux.

# Let an AI do it

An AI with access to your computer, such as Claude Code or Codex, can
install the viewer for you. Give it this sentence.

```text
Read https://<subdomain>.<domain>/install.md and install the OKF Viewer on my computer. Ask me first which features I want.
```

Every running viewer delivers these instructions at `/install.md`. The
page behind the **i** in the header shows the sentence with the right
address and a button that copies it. The AI checks Node.js, Git, the free
space and the port. Then it asks about ten short questions in everyday
words, or takes the usual settings if you prefer that.

- **What and where:** the folder, the bundles, and whether some of them lie
  on a private Git server.
- **Who uses it:** only you on this computer or other devices too, e-mail
  for other people, and who may read a new bundle at once.
- **What it can do:** the extensions, the semantic search, access for
  agents without a key, and the look.

It repeats your answers, writes them into the [settings](../reference/settings.md) with
an explanation above each line, starts the viewer and tests it. You type
passwords and tokens into that file yourself, never into the chat. You also
create the first admin yourself.

# Four commands

```bash
git clone https://github.com/arpablo/HenniOKFMono.git okf-viewer
cd okf-viewer
npm ci
npm run viewer
```

Then open `http://localhost:3382`.

| Command | What it does |
| --- | --- |
| `git clone` | fetches the code into the folder `okf-viewer` |
| `npm ci` | installs the dependencies exactly as the lock file names them |
| `npm run viewer` | starts the viewer with the library of the examples |

`npm run viewer` prints a **setup token** when it starts. That is the
secret word with which you create the first admin, as
[The first admin](first-admin.md) shows. To choose the word
yourself, set `OKF_SETUP_TOKEN` before you start.

The [releases](https://github.com/arpablo/HenniOKFMono/releases) hold
the tested versions. Take one as "Source code (zip)" in place of
`git clone`, or fetch it by its tag.

```bash
git clone --branch v<version> https://github.com/arpablo/HenniOKFMono.git okf-viewer
```

# Your own bundles

Give one path after `npm run viewer --`, counted from the folder you are
in. The viewer works out what it is.

| Path | What the viewer shows |
| --- | --- |
| a folder with an `index.md` | this one bundle, which the start page opens at once |
| a folder with one bundle per subfolder | every bundle of it, as tiles |
| a zip file | the bundle in it |
| a library file ending in `.json` | sources and folders, as [The start configuration](start-configuration.md) describes |

```bash
npm run viewer -- examples/fina-s1          # one bundle
npm run viewer -- ../my-handbooks           # a folder of bundles
npm run viewer -- ../downloads/lamp.zip     # a zip file
npm run viewer -- ../my-library.json        # a full configuration
```

> [!IMPORTANT]
> The path only fills the library on the first start. After that the
> admin changes sources and folders in the browser. Start with another
> path, and the library is filled anew, while the old one is kept as
> `library.previous.json`.

# Good to know

- Everything the viewer keeps lies in `apps/bundle-viewer/.data`.
  Delete that folder to start from scratch.
- Ctrl+C stops the viewer.
- `npm run check` runs formatting, linting, the types and the unit
  tests, and `npm run test:e2e` the browser tests.
