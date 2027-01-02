# Decisions: Operation

Decisions and determinations on the image, a VPS, backup, sync after a push.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

28. **Backup and sync after a push, and an entry to all types**
    (2026-12-08): the backup runs on the VPS, a push brings a new state at
    once, and a page shows all types and leads to their concepts.
    Determinations DR, DS and DT.
206. **Back and forward in the desktop app** (2027-01-02): the app goes
     back and forward as a browser does. Determination NC.
205. **Rules in the desktop app** (2027-01-01): the rules work in the
     desktop app too. One can load a bundle with rules there, and the rules the
     open bundle states itself count as well. Determination NA.
188. **A website for the desktop app** (2026-12-30): a page with the
     commands that install the app on Windows, Linux and macOS, a short
     description of it and a link to the welcome page of the viewer, in the
     look of the viewer.
152. **The converters as services in Docker** (2026-12-26): both converters
     can run as further services of the Compose files. They get a directory
     mounted and convert it while it changes. The guide says how an admin
     sets them up and how a developer prepares a converter for Docker.
     Determination KY.
187. **The desktop app shows one bundle** (2026-12-29): the OKF Viewer as an
     app for macOS shows one bundle, a folder or a zip file, without signing
     in and without comments. Only the features can be switched. MCP stays.
     A folder or a zip file can be dropped on the viewer. No Quick Look. The
     app should start simply, without a Developer ID. Determinations MH
     and MI.

## Determined by Claude, confirmed

On 2026-12-08, confirmed with decision 44:

- **EI. The backup service** (from a review, 2026-12-08): old archives
  are removed only after a backup that succeeded and was checked; while
  backups fail, all stay. `--once` runs one backup and exits with 1 when
  it failed, for the workflow and the tests. The workflow "Image" runs
  the service so against the data directory of the started image,
  restores the archive into a fresh directory and starts a second
  container on it without `OKF_LIBRARY`; the restore of accounts,
  comments with replies and the library is checked in
  `tests/backup.test.ts`, since an account in the workflow would need the
  setup by hand. A second copy on another machine is not built: its
  target is for the user to choose.

On 2026-12-08, confirmed with decision 47:

- **CY. The image holds the bundle viewer**, built from
  `docker/Dockerfile`; Compose, backup and workflow are written for it.
- **CZ. The bundle viewer builds with `output: "standalone"`** and the root
  of the workspace as `outputFileTracingRoot`; `next start` keeps working
  with a warning, as in the earlier application.
- **DA. The container listens on port 3000** and keeps its data in
  `/data`, as the user `node` (UID 1000); the data directory on the VPS
  defaults to `/srv/okf-bundle-viewer`, the container and the Compose project
  are called `okf-bundle-viewer`.
- **DC. The tokens of Git sources come from `docker/sources.env`,**
  optional, through `env_file`, so that a new source needs no change of
  the Compose file.
- **DD. `docker/compose.traefik.yml` brings a Traefik** for a VPS that has
  none, with the names the bundle viewer expects by default; the earlier
  application assumed one was there.
- **DE. The workflow "Image" publishes to the registry of the owner** of
  the repository as `okf-bundle-viewer`, named from
  `github.repository_owner`, and runs the backup against the started
  image before it publishes.
- **DF. `INSTALL.md` lies at the root**, beside `README.md`, in English
  like every file of the repository.
- **DL. The service `data-owner` in `docker/compose.vps.yml`** runs as
  root before every start of the bundle viewer and gives the data
  directory (not its content) to UID 1000; the viewer waits for it with
  `service_completed_successfully`. So no `chown` by hand is needed, and
  the Docker Manager of Hostinger, which runs no command on the VPS, can
  install it. `INSTALL.md` describes that way in its last section.
- **DR. The backup as a service** (decision 28): `docker/backup-loop.mjs`
  in the image, run by the service `backup` of `docker/compose.vps.yml`
  (network none, UID 1000), once at its start and then every
  `BACKUP_EVERY_HOURS` (24), into `OKF_BACKUP_DIR`
  (`/srv/okf-bundle-viewer-backup`), kept `BACKUP_DAYS` (14); the same
  parts and the same check as `docker/backup.sh`, which stays for cron.
  It opens the database of the accounts read only from a second process
  and copies it with the backup function of SQLite. `data-owner` gives the
  directory of the backups to UID 1000 as well. No copy to another
  machine: the snapshots of Hostinger or a fetch of the archives.
- **DS. The sync after a push** (decision 28): the workflow "Sync" on a
  push to `main` that changes `examples/**` or `knowledge/**`, calling
  `POST /sync` with the repository variable `OKF_SYNC_URL` and the secret
  `OKF_SYNC_TOKEN`; without them it ends green and does nothing.
  `docker/compose.vps.yml` no longer sets `OKF_SYNC_TOKEN` in
  `environment`, where an empty default overrode `sources.env`; it comes
  from `sources.env` or `.env`. The token is made in the browser terminal
  and copied by the user into the secret; it never passes through Claude.

## Determined by Claude, unconfirmed

- **NC. How the desktop app goes back and forward** (2027-01-02,
  unconfirmed). Decision 206. Two arrows at the left of the header of the
  viewer, in the app only, a menu Go, Cmd+arrow and Cmd+[ on a Mac, Alt+arrow
  elsewhere, and the side buttons of a mouse. Opening or closing a bundle and
  another rule bundle clear the history, because its pages belong to a viewer
  that has stopped. The swipe with two fingers on a trackpad is not built:
  Electron offers none that works with the default settings of macOS.
- **NB. The desktop app carries the version of the release** (2027-01-01,
  unconfirmed). `apps/desktop/package.json` and its lock file name the version of
  the newest entry of `whats-new.md`, and `tests/manuals.test.ts` compares them.
  The MCP server of the app names it too. Until then both said 0.1.0. The
  viewer itself still takes its version from the tag in Git.
- **NA. How the desktop app loads a rule bundle** (2027-01-01, unconfirmed).
  Decision 205. One rule bundle, a folder or a zip file, counts for every bundle
  that is opened and is kept across starts, also when the open bundle is closed.
  Another choice starts the viewer anew and shows `/settings/rules`. The
  bundle is a second source named `rules`, hidden by `leaveOut()` from the
  lists, the search and the start page, so that the app still shows one bundle.
  A finding links to its rule, whose page is then shown. Over MCP it is
  listed as a second bundle. A folder dropped on the window is always opened,
  never taken for its rules. `OKF_RULES` counts with `OKF_MODE=desktop` only,
  since the web application has the choice in its settings.
- **MH. How the desktop app works** (2026-12-29, unconfirmed). Decision
  187. `apps/desktop` runs the standalone output of the viewer in a utility
  process of Electron on a Unix domain socket in the directory of the app,
  readable by its user alone, and shows it on the scheme `okf-viewer`. No
  port is opened. `OKF_MODE=desktop` makes the person a guest who chooses a
  layout and switches the features on `/settings/viewer` without signing in.
  The proxy answers "not found" for the pages of accounts, comments,
  favorites, the welcome page, the plugins, the status, sync and every other
  setting. Ratings and plugins are left out of the features. A new bundle
  restarts the viewer with `OKF_BUNDLE`, and the library is seeded anew from
  it. MCP runs over stdio, started by the client with the binary of the app
  (`ELECTRON_RUN_AS_NODE=1`), as a guest without a key. The branch
  `desktop-app` of 2026-12-21, with an owner as admin and agents with keys,
  is replaced.
- **MF. How the website of the desktop app is built and served**
  (2026-12-30, unconfirmed). Decision 188. `apps/desktop-site` builds one
  page per language with Node.js alone and takes fonts, tokens and
  `welcome.css` from the viewer. It serves the install scripts itself, so
  the commands do not name a branch. No image of its own: a service fetches
  the repository at a commit and builds into a volume for nginx. For Linux
  `apps/desktop/install-linux.sh` is new.
- **MI. Installing the desktop app without a Developer ID** (2026-12-29,
  unconfirmed). Decision 187. The app has an ad-hoc signature. The workflow
  "Desktop" puts zip files into the pre-release `desktop-latest`, and
  `apps/desktop/install.sh` downloads one with curl, checks the signature
  and copies the app into `/Applications`. A file from curl carries no
  attribute `com.apple.quarantine`, so Gatekeeper does not ask. Nothing is
  switched off system-wide. On 2026-12-29 Armin asked for Windows and
  Linux too: the viewer serves on a named pipe on Windows, the workflow
  builds an installer for Windows (NSIS, for the user alone, unsigned) and
  an AppImage for Linux, and `install.ps1` installs on Windows with
  `Invoke-WebRequest`, which sets no mark of the web.
- **KY. How the converters run in Docker** (2026-12-26, unconfirmed).
  Decision 152. One image for all converters, `okf-converters` from
  `docker/Dockerfile.converters`, whose first word chooses the converter.
  It has no build step, since Node.js runs the TypeScript. The services
  `obsidian` and `csv` stand in both Compose files behind profiles, so that
  nothing changes for those who do not name them in `COMPOSE_PROFILES`. For
  the same reason no variable of theirs is required. They mount the folder
  read only, have no port on the host and share one token with the viewer,
  `OKF_SOURCE_CONVERTERS`, which has to stand in `.env`, because Compose fills in
  its files from there and not from `sources.env`. The admin adds the source
  once by hand. The health check asks for the list of bundles as the viewer
  does. Docker only shows it and restarts nothing for it. The
  image is built for `amd64` and `arm64` also as `latest`. A converter of
  one's own takes the image as its base.
- **IO. Every setting in the backup** (2026-12-22, unconfirmed). Decision
  114. Both backups keep their own list of parts, because one is a shell
  script on the server and the other runs in the image; a test compares
  them. `library.previous.json`, the copy left by a new seed, stays out.
  The settling of a library without `visibility.json` is unchanged: it
  still opens every bundle, strict or not. For an archive from before this
  change the operator adds an empty file of version 2 and starts strict
  (`INSTALL.md`). The check of the image hides a bundle before the backup
  in place of the file of version 1 it wrote after the restore;
  `visibility-settle.test.ts` and `bundle-visibility.test.ts` cover the
  settling. The second copy of the plan is dropped (decision 42). With
  `library-seed.json` in the archive, a restore needs the same
  `OKF_LIBRARY` or `OKF_BUNDLE` as before, else the library is seeded anew;
  the first run of the image check showed it, and `INSTALL.md` says so.
