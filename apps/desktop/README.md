# OKF Viewer for the desktop

The OKF Viewer as an Electron application for macOS. It shows one bundle, a
folder or a zip file, to the person at the computer. No one signs in, no one
comments, and no network port is opened. Reading, the search, the graph, the
maps with their reader and e-book and the layouts are those of the web
application. The gear leads to the features of the viewer, which can be
switched on and off.

## Installing

One line in the Terminal installs the latest build into `/Applications` and
opens it:

```bash
curl -fsSL https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install.sh | bash
```

The app has an ad-hoc signature only, because there is no Developer ID. A
file that curl downloads carries no mark of a download, so macOS opens the
app without asking. A dmg downloaded in a browser carries that mark: macOS
then opens the app only after you allow it once under Privacy and Security
in the system settings.

## Opening a bundle

Drop a folder or a zip file on the window or on the icon of the app in the
Dock, or choose one with File, Open Bundle Folder (Cmd+O) or Open Bundle Zip
File (Shift+Cmd+O). The app opens the bundle shown last at its next start.

## Agents

File, Connect an Agent (MCP), shows the entry for the configuration of an
MCP client and copies it. The client starts the MCP server itself, over
stdio, with the binary of the app as plain Node (`ELECTRON_RUN_AS_NODE=1`)
and the script `mcp-stdio.cjs` of the app. It reads the bundle opened last,
without a key and with the reading tools only, also while the app is closed.

## How it works

The main process starts the standalone output of `apps/bundle-viewer` in a
utility process of Electron with `OKF_MODE=desktop` and `OKF_BUNDLE` set to
the bundle. That process serves the viewer on a Unix domain socket in the
directory of the application, readable by its user alone. The window loads
`okf-viewer://app/`, and every request goes through `protocol.handle()` to
the socket. When another bundle is opened, the viewer starts anew with it.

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

On macOS `npm run dist` makes a dmg and a zip file for Apple silicon and for
Intel. The workflow `Desktop` builds them on a macOS runner, keeps them as an
artifact of the run and puts the zip files into the pre-release
`desktop-latest`, from which `install.sh` installs.

For development, `OKF_BUNDLE`, `OKF_DATA` and `OKF_STYLE` are passed on:

```bash
OKF_BUNDLE="$PWD/../../examples/fina-s1" npm start
```

Without `OKF_DATA` the data directory is `data` in the directory of the
application, on macOS `~/Library/Application Support/OKF Viewer/data`.
