# Status: Operation

What exists and since when, on the image, a VPS, backup, sync after a push.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2027-01-02: back and forward in the desktop app

The desktop app goes back and forward with two arrows in the header, a menu
Go, the keyboard and the side buttons of a mouse (decision 206, determination
NC). Tried in Electron on Linux under Xvfb. The keys of the Mac and Windows
are not tried there.

## 2027-01-01: a rule bundle in the desktop app

The desktop app loads a second bundle for its rules, from the menu File or the
page `/settings/rules`, which it now serves (decision 205, determination NA).
The rules count beside those of the open bundle, in the findings and in
`list_findings` of MCP over stdio. Tried in Electron on Linux under Xvfb, with
a folder and a zip file. Not tried on a Mac or on Windows.

## 2026-12-30: the website of the desktop app

`apps/desktop-site` builds the page from which the desktop app is
installed, `docker/compose.desktop-site.yml` serves it on a VPS. Decision
188, determination MF. `install-linux.sh` was run on Ubuntu 24.04 in a
container, without a desktop.

## 2026-12-29: the desktop app for one bundle

`apps/desktop` is the OKF Viewer as an Electron app for macOS, Windows and
Linux: one bundle, a
folder or a zip file, opened from the menu, the start page or by dropping it
on the window or the Dock. No sign-in, no comments, the features on
`/settings/viewer`, MCP over stdio without a key. The workflow "Desktop"
builds a dmg and a zip file for arm64 and x64 with an ad-hoc signature and
an installer for Windows and an AppImage for Linux, tries each, and puts
them into the pre-release `desktop-latest`. `apps/desktop/install.sh` and
`install.ps1` install from there. Decision 187, determinations
MH and MI. Tried in Electron on Linux under Xvfb. Open: a run on a Mac, tests
against Electron in the workflow.

## 2026-12-26: the converters as services in Docker

`docker/Dockerfile.converters` makes one image with the converters for
Obsidian and for CSV files. `compose.local.yml` and `compose.vps.yml` hold a
service for each, off until `COMPOSE_PROFILES` names it.
`docker/check-converters.sh` runs the image on the examples, and the workflows
"Image" and "Release" publish it as `ghcr.io/<owner>/okf-converters`.
Decision 152, determination KY. Not there: the viewer does not add the source by
itself, and one service converts one folder.

## 2026-12-22: the backup holds every setting

`docker/backup.sh` and `docker/backup-loop.mjs` left out `visibility.json`,
`access.json`, `featured.json` and `library-seed.json`. A restored library
without `visibility.json` gave every bundle the level everyone, hidden
ones too. Both now archive them, the tests start the library on a restored
backup and compare what each role sees. `Optimierungen.md` holds the plan
this comes from (decision 114, determination IO).

## 2026-12-07: the image for a VPS

- **`docker/`:** `Dockerfile` (the bundle viewer), `build.sh`, `compose.vps.yml` behind Traefik,
  `compose.traefik.yml`, the templates `vps.env.example` and
  `sources.env.example`, `backup.sh` and the empty seed `library.json`
  (determinations CY to DF).
- **`.github/workflows/image.yml`:** builds after a green "Check" on
  `main`, starts the image, checks it with the backup, and publishes it.
- **`INSTALL.md`:** the installation on a VPS, step by step.
- Built and started locally without `git` in the image (the container of
  the session reaches no Debian mirror); the full image is checked only by
  the workflow.

## 2026-12-07: on a VPS

- **The image runs on a real VPS:** a Hostinger VPS with Docker and
  Traefik, installed through the Docker Manager without a terminal; the
  first admin signs in over https.
- **`docker/compose.vps.yml`** has the service `data-owner` (determination
  DL); `INSTALL.md` has the section "Without a terminal: the Docker
  Manager of Hostinger".
