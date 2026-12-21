# OKF Viewer for the desktop

The OKF Viewer as an Electron application for macOS. It shows the same
pages as the web application, for one person on one computer, and opens no
network port. The concept is in `desktop-app-concept.md` at the root of the
repository.

## How it works

The main process starts the standalone output of `apps/bundle-viewer` in a
utility process of Electron. That process serves the viewer on a Unix
domain socket in the directory of the application, readable by its user
alone. The window loads `okf-viewer://app/`, and every request goes through
`protocol.handle()` to the socket. The person at the computer is the owner
of the viewer and always its admin, without signing in.

## Build and start

The directory is not part of the npm workspace and has its own lock file.

```bash
cd apps/desktop
npm ci
npm run build        # next build of the viewer, then the shell
npm run build:main   # the shell alone, on an existing next build
npm start
npm run dist         # everything, then the app in release/
```

On macOS `npm run dist` makes a dmg for Apple silicon and one for
Intel. The workflow `Desktop` builds them on a macOS runner and keeps them as
an artifact of the run. Without a Developer ID the app has an ad-hoc
signature only. macOS opens it only after you allow it once under Privacy
and Security in the system settings.

## The first start

Without a library the start page offers to add a folder of bundles or a zip
file through the file dialog, or to load the examples and the documentation,
which ship inside the app.

## Agents

The page Agents creates an agent and its API key and shows the configuration
for an MCP client. The client starts the MCP server itself, over stdio, with
the binary of the app as plain Node (`ELECTRON_RUN_AS_NODE=1`) and the script
`mcp-stdio.cjs` of the app. With `OKF_API_KEY` it acts as that agent and may
comment, without a key it only reads. It reads the index the app built and
works while the app is closed.

For development, the shell passes `OKF_LIBRARY`, `OKF_BUNDLE`, `OKF_DATA`
and `OKF_STYLE` on to the viewer:

```bash
OKF_LIBRARY="$PWD/../../examples/library.json" npm start
```

Without `OKF_DATA` the data directory is `data` in the directory of the
application, on macOS `~/Library/Application Support/OKF Viewer/data`.
