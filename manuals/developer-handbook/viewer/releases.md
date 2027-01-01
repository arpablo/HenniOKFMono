---
type: Guide
title: Releases and images
description: How a release is made, what it holds, how the images are built and which check runs when.
tags: [releases, docker, workflows]
generated: { by: claude-code/2.1.358, at: "2027-01-01T18:15:00Z" }
---

# Two kinds of versions

| | `latest` | A release such as `0.3.0` |
| --- | --- | --- |
| Made | after each green change of `main` | when someone starts it |
| Tested | on Linux, in Chromium | also on Windows, in Firefox and WebKit, and with up to 50,000 pages |
| Image for | `amd64` | `amd64` and `arm64` |
| Suits | a server that follows the development | everyone else |

# Before a release

Write what is new for the people who use the viewer. The page `whats-new.md` of the
bundle `manuals/welcome-to-the-okf-viewer` gets an entry at the top, with the
version, the date, one sentence and three to five features, each with a link to its
page in the documentation. The `index.md` of that bundle names the newest release, and
a test compares the two. Set the same version in `apps/desktop/package.json` and its
lock file, which the same test compares. Merge this together with the last change before the release,
so that the release holds it.

# Making a release

1. On GitHub open **Actions**, then **Release**, then **Run workflow** on the branch
   `main`.
2. Enter the version without `v`, such as `0.1.0`. A version with a suffix, such
   as `0.2.0-rc.1`, becomes a pre-release.
3. The workflow tests and builds. Then it makes the tag `v0.1.0`, the image and the
   release. If anything fails, none of them is made.

**Try it first.** Without a version the workflow is a rehearsal. Everything
runs, but there is no tag and no release. Two images without a tag stay in the
registry.

A tag such as `v0.1.0` that you push starts the same workflow. So does a release made
on the page **Releases** of GitHub. Such a release is public at once, before the
tests ran, and gets its files only at the end.

# What a release holds

| Part | What |
| --- | --- |
| Notes | how to install, then the merged pull requests, which GitHub lists |
| `okf-viewer-docker-<version>.zip` | the Compose files and the templates of their settings, with the image of this version |
| Source code | for the installation with Node.js, attached by GitHub |
| Image of the viewer | `ghcr.io/<owner>/okf-bundle-viewer` with the tags `<version>` and `<major>.<minor>` |
| Image of the converters | `ghcr.io/<owner>/okf-converters` with the same tags |

# Where the version comes from

The version in the `package.json` files plays no part for the viewer. Only the desktop
app takes its version from its own `apps/desktop/package.json`. The page `/status` shows
the version that Git knows from the tag, such as `v0.2.0-3-g54c6b53`. That is the third
commit after 0.2.0.

- An image gets it in the variable `OKF_VERSION` when it is built.
- A clone asks Git.
- The source code of a release has it in `apps/bundle-viewer/version.txt`. Git
  writes it there when it packs the code.

The image `latest` of a released commit was built before the tag, so it still names
the version before. Therefore a release starts the workflow **Image** once more,
unless `main` has moved on.

# What runs when

| Workflow | Pull request and push to `main` | Release |
| --- | --- | --- |
| `check.yml` on Linux, with Prettier, ESLint, types, Vitest and the browser tests | yes | yes |
| `windows.yml`, with `npm ci`, `npm run viewer`, types, Vitest, and the browser tests on the production build | no | yes |
| `long.yml` on Linux, with Firefox, WebKit and the load test with 1,000, 5,000 and 50,000 pages | no | yes |
| Image for `amd64`, which is started, backed up and restored | after a push to `main` | yes |
| Image for `arm64`, tried in the same way | no | yes |
| Image of the converters, each of which serves and converts its example | after a push to `main` | yes |
| `desktop.yml` on macOS, Windows and Linux, with the desktop app for each, tried, in the pre-release `desktop-latest` | after a push to `main` that changes the app, the viewer or a package | no |

The times of the load test stand in the summary of the run.

# An image of your own

A fork builds its own images under your name, and `docker/build.sh` builds one on
your computer. The page "Choosing how to run it" of the bundle **OKF Viewer
Documentation** describes both.
