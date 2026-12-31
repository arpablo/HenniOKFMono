---
type: Guide
title: Trying it yourself
description: Two ways to run the OKF Viewer with the example bundles, from the source code with npm or as a Docker image, and where the full guide is.
tags: [installation, npm, docker]
generated: { by: claude-code/2.1.358, at: "2026-12-31T10:45:00Z" }
---

# From the source code

You need Node.js 22 or newer and Git. Fetch the code, install it once and
start the viewer.

```bash
git clone https://github.com/arpablo/HenniOKFMono.git okf-viewer
cd okf-viewer
npm ci
npm run viewer
```

The viewer runs at `http://localhost:3382` with the example bundles and
the documentation. It prints a setup token when it starts. With that token
you create the first admin on the sign-in page.

To look at your own bundles, give a path.

```bash
npm run viewer -- ../my-bundle        # one bundle
npm run viewer -- ../my-bundles       # a folder of bundles
npm run viewer -- ../my-library.json  # sources and folders
```

# With Docker

The viewer also comes as a Docker image. One command starts it with the
examples and a volume that keeps its data.

```bash
docker run -d --name okf-viewer -p 3000:3000 \
  -e OKF_URL=http://localhost:3000 \
  -e OKF_LIBRARY=/app/examples/library.json \
  -e OKF_SETUP_TOKEN=<a long random word> \
  -v okf-data:/data \
  ghcr.io/arpablo/okf-bundle-viewer:latest
```

Open `http://localhost:3000` and create the first admin with the setup
token.

# Going further

The bundle **OKF Viewer Documentation** in the same library describes the
installation on a server with a daily backup, every setting, and what each
role can do.

Back to the series, [part 1](../from-obsidian-to-a-viewer.md),
[part 2](../a-library-of-bundles.md), [part 3](../okf-as-a-contract.md),
[part 4](../two-tours-one-gallery.md), [part 5](../roles-and-visibility.md), [part 6](../agents-and-search.md) or
[part 7](../beyond-plain-okf.md).
