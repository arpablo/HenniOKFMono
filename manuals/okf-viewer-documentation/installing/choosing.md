---
type: Guide
title: Choosing how to run it
description: Four ways to run the viewer, what each of them needs, and what to know about the Docker image.
tags: [installation, docker, npm, overview]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Four ways

Take the first way to try the viewer or to look at your own bundles. For
readers on the web the viewer needs a server with an address of its own.

| Way | For | What you need |
| --- | --- | --- |
| [On your own computer](own-computer.md) with npm | trying the viewer, writing a bundle, working on the code | Node.js 22 or newer, Git, about 3 GB of disk space |
| [With Docker on your own computer](docker-own-computer.md) | a viewer on your computer without Node.js | Docker |
| [On a server with Docker](server.md) | serving other people | a server with Docker, a domain, a terminal |
| [Docker without a terminal](docker-manager.md) | serving other people, set up in the browser | a VPS at Hostinger with Docker and Traefik, a domain |

Every way ends with [the first admin](first-admin.md).

# From the installation to your readers

1. **Install** the viewer in one of the four ways and create the first admin.
2. **Add your bundles.** Decide whether one source holds one bundle or a
   collection ([Adding a Git repository](../running/git-sources.md)).
3. **Arrange them** in [folders](../running/folders.md), give the library a
   title and choose a [layout](../running/layout.md).
4. **Decide who sees them** ([Who sees what](../running/who-sees-what.md)).
5. **Let people in.** Create [accounts](../running/accounts.md), or allow
   [signing up](../running/sign-up.md), and give agents
   [access](../running/agent-access.md).
6. **Go through the checklist** [Before you share](before-you-share.md).

# The Docker image

The three ways with Docker use the same image,
`ghcr.io/arpablo/okf-bundle-viewer`. It is Node 22 with Git, runs as the
user `node` (UID 1000) on port 3000 and keeps its
[data directory](../reference/data-directory.md) at `/data`. The image is
public, so pulling it needs no login.

| Tag | What it is | Processors |
| --- | --- | --- |
| `latest` | the newest state of the code, built after every green check | Intel and AMD (`amd64`) |
| the short commit or the date | one state of the code | `amd64` |
| a version such as `0.1.0` | a [release](https://github.com/arpablo/HenniOKFMono/releases) | `amd64` and ARM (`arm64`), so also a Mac with Apple silicon |
| two numbers such as `0.1` | the newest release `0.1.x` | `amd64` and `arm64` |

# An image of your own

You need one when you change the code, for example for a layout of your own.
Build it in a clone of the repository. That takes some minutes and about
4 GB of memory.

```bash
docker/build.sh -t okf-bundle-viewer
```

Then set two variables where the settings of your installation stand.

```text
OKF_IMAGE=okf-bundle-viewer
OKF_PULL_POLICY=never
```

In a fork on GitHub the workflow "Image" builds the image for you and
publishes it as a package of your account. That package is private at first.
Make it public in its settings, or log in once with a personal access token
(classic) that has only the scope `read:packages`. A fine-grained token
cannot read the registry.

```bash
docker login ghcr.io -u <github-user>
```
