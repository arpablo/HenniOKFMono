# OKF Viewer for the desktop

The OKF Viewer as an Electron application for macOS, Windows and Linux. It
shows one bundle, a
folder or a zip file, to the person at the computer. No one signs in, no one
comments, and no network port is opened. Reading, the search, the graph, the
maps with their reader and e-book and the layouts are those of the web
application. A map is saved as a PDF file directly: the print view calls
`window.okfDesktop.savePdf()`, and the app writes the pages with
`printToPDF`. The gear leads to the features of the viewer, which can be
switched on and off. Ratings and the shared vocabulary are always off, since no one signs in and
there is only one bundle (`DESKTOP_OFF` in `apps/bundle-viewer/src/lib/extensions.ts`).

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

On Windows, one line in PowerShell installs the app for the user:

```powershell
irm https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install.ps1 | iex
```

The installer is not signed. A file that PowerShell downloads carries no
mark of the web, so SmartScreen does not warn.

On Linux, one line puts the AppImage into `~/.local/bin` and the app into the
menu. It names the package to install when FUSE 2 is missing:

```bash
curl -fsSL https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install-linux.sh | bash
```

## Opening a bundle

Drop a folder or a zip file on the window or on the icon of the app in the
Dock, or choose one with File, Open Bundle Folder (Cmd+O) or Open Bundle Zip
File (Shift+Cmd+O). The app opens the bundle shown last at its next start.
File, Close Bundle (Shift+Cmd+W), leads back to the start page. Its picture
belongs to the layout chosen in the viewer, one for each layout, made with
Magnific (`src/assets/`).

## Going back and forward

The window has no bar of a browser, so the header of the viewer shows two
arrows in the app (`apps/bundle-viewer/src/components/desktop-history.tsx`).
The menu Go, Cmd with an arrow key on a Mac, Alt with one on Windows and
Linux, and the side buttons of a mouse do the same. The main process keeps
the state (`navigationHistory` of Electron) and sends it to the page after
every navigation. Opening or closing a bundle clears it, since the viewer
starts anew.

## Rules

Rules the open bundle states itself (`OKF-Rule`) count without doing anything.
File, Rule Bundle, loads a second bundle, a folder or a zip file, whose rules
count for every bundle that is opened, until it is removed. The page
`/settings/rules` has the same buttons. The main process hands the path to the
viewer as `OKF_RULES`, which makes it a second source named `rules` in the
library. The viewer leaves that bundle out of its lists and its search and
shows it only at its own pages and on the page of the rules
(`apps/bundle-viewer/src/lib/load.ts`). `state.json` keeps the choice.

## Agents

File, Connect an Agent (MCP), shows a prompt and copies it. An agent that
gets it adds the MCP server to its configuration, with `claude mcp add` in
Claude Code or the JSON entry the prompt holds, and calls `list_bundles` to
check it (`src/mcp-config.ts`). The agent starts the MCP server itself, over
stdio, with the binary of the app as plain Node (`ELECTRON_RUN_AS_NODE=1`)
and the script `mcp-stdio.cjs` of the app. It reads the bundle opened last,
without a key and with the reading tools only, also while the app is closed.

## How it works

The main process starts the standalone output of `apps/bundle-viewer` in a
utility process of Electron with `OKF_MODE=desktop` and `OKF_BUNDLE` set to
the bundle. That process serves the viewer on a Unix domain socket in the
directory of the application, readable by its user alone, on Windows on a
named pipe with a new name each launch. The window loads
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

`npm run dist` builds for the system it runs on: on macOS a dmg and a zip
file for Apple silicon and for Intel, on Windows an installer, on Linux an
AppImage. The workflow `Desktop` builds all of them, tries the MCP server
of each and the page of an example bundle on macOS and Linux
(`scripts/smoke-mcp.mjs`, `scripts/smoke-app.sh`), keeps them as artifacts
of the run and puts them into the pre-release `desktop-latest`, from which
`install.sh` and `install.ps1` install.

For development, `OKF_BUNDLE`, `OKF_RULES`, `OKF_DATA` and `OKF_STYLE` are passed on:

```bash
OKF_BUNDLE="$PWD/../../examples/fina-s1" npm start
```

Without `OKF_DATA` the data directory is `data` in the directory of the
application, on macOS `~/Library/Application Support/OKF Viewer/data`.
