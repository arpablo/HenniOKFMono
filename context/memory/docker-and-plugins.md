# Memory: Docker and plugins

## Docker

- **Docker creates a missing host directory of a bind mount as root**
  (2026-12-07): the viewer, running as UID 1000, then cannot write to
  `/data`. The service `data-owner` of `docker/compose.vps.yml` gives the
  directory to UID 1000 before every start.
- **The Docker Manager of Hostinger runs no command on the VPS**
  (2026-12-07): its API creates, updates and restarts a Compose project
  from YAML and an environment, and reads its logs; whatever needs a shell
  (a `chown`, removing a directory) runs in a short service of the
  Compose file. Reading a project returns its environment in plain text.
- **"Username or password is wrong" can be a password the browser filled
  in** (2026-12-07): on the first VPS the first admin could not sign in;
  after the accounts were removed and the admin created again with the
  password typed by hand, signing in worked. The sign-in form shows that
  message for every error other than 429 and a ban.

- **Building the image in a cloud session** (2026-12-07): `dockerd` is
  installed but not started (`dockerd &`); Docker Hub answers 429, so pull
  `mirror.gcr.io/library/node:<tag>` and tag it as `node:<tag>`; the agent
  proxy takes only HTTPS, refuses `deb.debian.org`, and is reached only
  with `--network host` and its CA through `--build-context`. A test build
  therefore needs a copy of the Dockerfile with that setup and without
  `apt-get`; the full image is checked by the workflow "Image".
- **The standalone output of the workspace** (2026-12-07) lies at
  `.next/standalone/apps/<app>/server.js` with the modules at
  `.next/standalone/node_modules`, and also traces `src/` and `e2e/` of the
  application, which the image leaves out. `.next/static` and `public/`
  are not copied by Next.js.

## Plugin HTTP tests (2026-12-15)

Build the Viewer before running `OKF_TEST_PLUGIN_BUILD=1 npx vitest run apps/bundle-viewer/test/plugin-server.test.ts`.
The test starts the standalone server on loopback. Its configured HTTPS
origin is for checking generated URLs only. It never contacts that origin.

## Plugin installation (2026-12-15)

Claude Code 2.1.347 refused a bare dot as a marketplace source.
In Bash both clients accepted `"$PWD"` from the extracted marketplace
root. Set both `OKF_TEST_PLUGIN_BUILD=1` and `OKF_TEST_PLUGIN_BROWSER=1`
to exercise the page with Chromium after building the Viewer.

## Release store (2026-12-15)

Opening a writable release store creates its parent directory. Use
SQLite in memory for previews and read existing stores without schema
writes. A union member whose `kind` is itself a union (`"rollback" |
"block"`) is not narrowed away by two checks of `kind`: narrow by a
field of that member (`"version" in change`). To measure standalone delivery use the command in
[test-support/plugins/recovery.md](../../test-support/plugins/recovery.md).

## 2026-12-15. Testing hybrid plugins

Set OKF_BUNDLE for a temporary single bundle. It takes precedence over
OKF_LIBRARY. After approval change one source and keep the original ZIP.
Compare the live result before and after refreshing the index. Revoke
the same key and repeat the request to check authorization on every call.
