# Concept: the OKF Viewer as a desktop application (Electron)

Status: 2026-12-21. Steps D0 to D5 are built in `apps/desktop`, D6 in part: the manual page stands, the tests against Electron are open. Still open from D4: drop of folders, menus, preferences, the `git` check, tokens in the keychain, the plugin zips in place of `/plugins` (section 10).
The user answered the questions of the first draft on 2026-12-21 and then
chose a purely local application without a port, with MCP over stdio
(section 11). This version follows those answers.

## 1. Goal

A desktop application named **OKF Viewer**, for macOS first, that does what
the OKF Viewer of `apps/bundle-viewer` does, for one person on one computer:

- The application is purely local. It opens no network port; nothing on
  the network and no other program reaches its pages.
- The person at the computer is always the admin. There is no sign-in, no
  sign-up, no password, no passkey and no e-mail.
- Agents reach the library through MCP over stdio: the agent starts a small
  process of the app and talks to it on standard input and output.
- The user management stays only for agents: the admin creates accounts
  with the role agent and their API keys, so that the comments of an agent
  carry its name.
- Everything else (library, folders, sources, reading, search, tags, graph,
  types, concepts, findings, hazards, embeds, comments, ratings, style
  variants, extensions, plugins, status) works as in the web application.

The web application stays as it is. The desktop application runs the same
code in a second way, not a fork of it.

## 2. Options considered

| Option | What it means | Verdict |
| --- | --- | --- |
| A. Next.js inside the app, no port, MCP over stdio | Electron registers its own protocol for the window and hands each request to the Next.js request handler of `apps/bundle-viewer`, which runs inside the app. MCP is a separate stdio process. | **Chosen** (2026-12-21). Reuses every page, server component, server action, route and package without a port. |
| B. New app without Next.js, IPC | The pages become a React app in the window; the server work moves into the main process behind IPC. | Rejected: about 70 pages, routes and actions would be written again, and two interfaces would need care. |
| C. Local server on a port | The first draft: the standalone server on `127.0.0.1`, MCP over HTTP. | Replaced: it opens a port that every local program reaches. |

## 3. Architecture

```
+---------------------------- OKF Viewer.app -----------------------------+
|                                                                         |
|  window (renderer, sandboxed)                                           |
|     okf-viewer://app/...                                                |
|        |  protocol.handle("okf-viewer")                                 |
|        v                                                                |
|  main process  -- menus, dialogs, drag and drop, external links         |
|        |  HTTP over a Unix domain socket (viewer.sock, mode 0600)       |
|        v                                                                |
|  utility process: Next.js request handler of apps/bundle-viewer         |
|     OKF_MODE=desktop, OKF_DATA=<userData>/data                          |
|     pages, actions, routes, index, accounts, comments                   |
+-------------------------------------------------------------------------+
                         |  data directory (SQLite, library.json)
                         v
+---------------- started by the agent, not by the app -------------------+
|  OKF Viewer binary with ELECTRON_RUN_AS_NODE and mcp-stdio.js           |
|     @okfmono/okf-mcp with the stdio transport                           |
+-------------------------------------------------------------------------+
            ^ stdin / stdout
            |
   Claude Code, Codex, any MCP client
```

### 3.1 The protocol instead of a port

- The main process registers the scheme `okf-viewer` as privileged
  (`standard`, `secure`, `supportFetchAPI`, `stream`, `corsEnabled`) before
  the app is ready, and handles it with `protocol.handle()`. The window
  loads `okf-viewer://app/`. (`okf://` is not used: the MCP server already
  names its resources `okf://page/...`.)
- Every request of the window (the page, the page data of Next.js, a server
  action, an image, a download) goes through this handler. No socket is
  opened.
- The handler passes the request to the Next.js handler and streams the
  answer back as a `Response`, so that the streaming of React server
  components and of server actions keeps working.

### 3.2 Where Next.js runs

Built in step D0: `utilityProcess.fork()` starts a small host
(`apps/desktop/src/host.ts`) that loads the standalone output of
`apps/bundle-viewer` with the request handlers of Next.js and serves them
on a **Unix domain socket** `viewer.sock` in the directory of the
application, with the mode 0600. It opens no network port. The protocol
handler of the main process (`bridge.ts`) sends each request of the window
to that socket. A socket keeps the HTTP of Node, so Next.js runs unchanged,
and reading sources or building the index never blocks the main process.
Messages over a port of Electron were the first idea and were not needed.

Next.js sees the host `app`; its absolute addresses (`http://app/...`) are
turned back to the scheme. Chromium keeps no cookies on a custom scheme, so
the main process keeps the few cookies of the viewer (language, view of
embeds, personal style, first visit) in `cookies.json`.

`better-sqlite3` 13 ships prebuilt binaries that load in Electron 45
without a rebuild.

### 3.3 The window

- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, no
  preload API in the first version: the pages need nothing from Node.
- Navigation stays within `okf-viewer://app`. Every other link and every
  `window.open` goes to the default browser (`shell.openExternal`).
- Downloads (plugin zips, exports) use the save dialog of the system.
- Window size and position are kept between launches.
- Closing the last window quits the app, also on macOS (decision 3 of
  section 11).

## 4. Desktop mode in the code

One switch, `OKF_MODE=desktop`, read once in `configureInstance()` of
`@okfmono/okf-next`, changes what the application does. Without it nothing
changes for the web application.

### 4.1 The owner: always admin, without signing in

- On the first launch the app creates one account with the role admin, the
  **owner**. Name: the user name of the computer, changeable on the account
  page. It has no password and no passkey.
- Only the window reaches the pages, so every request that arrives through
  the protocol is the owner. To keep this explicit and testable, the
  protocol handler adds the header `x-okf-owner` with a token that is new
  for every launch, and `identify()` of `@okfmono/okf-accounts/users` gets a
  third way besides the session and the API key: that header with that
  token is the owner (`via: "owner"`). The rule stays in
  `@okfmono/okf-accounts`; the application hands it the token through a
  configuration, as with `configureGuests()`.
- The owner cannot be deleted, banned or demoted.

### 4.2 What desktop mode switches off

| Web application | Desktop mode |
| --- | --- |
| `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` | not served (404); the header shows no sign-in |
| Passwords, passkeys, sessions of Better Auth | not used; Better Auth stays for the API keys of agents |
| `OKF_SETUP_TOKEN`, the first admin from the form | not needed: the owner is created at the first launch |
| `OKF_SIGN_UP`, e-mail (`OKF_SMTP_*`), captcha | ignored, always off |
| `OKF_URL`, `OKF_TRUSTED_ORIGINS`, sign-in limits | not needed: there is no network address |
| `/settings/access` (what guests may) | becomes what a keyless MCP client may (section 5.2) |
| `/mcp` over HTTP | not served: MCP runs over stdio (section 5) |
| Welcome cookie of `proxy.ts` | replaced by "first launch" (the welcome page once, then remembered in the data directory) |
| `/account`: password, passkeys, sign out | only the name and the language remain |

## 5. MCP over stdio

### 5.1 How an agent starts it

The app's own binary is the MCP server. An agent configures it as a command,
for example in Claude Code:

```json
{
  "okf-viewer": {
    "command": "/Applications/OKF Viewer.app/Contents/MacOS/OKF Viewer",
    "args": ["/Applications/OKF Viewer.app/Contents/Resources/mcp-stdio.js"],
    "env": { "ELECTRON_RUN_AS_NODE": "1", "OKF_API_KEY": "<key of the agent>" }
  }
}
```

With `ELECTRON_RUN_AS_NODE=1` the binary runs as plain Node: no window, no
icon in the Dock. The fuse `RunAsNode` of Electron must therefore stay on
in the packaged app. The agents page shows this configuration ready to copy,
with the real paths and the key.

`mcp-stdio.js` is one file, bundled with esbuild from a new small entry in
`apps/desktop`. It reads `OKF_DATA` (by default the data directory of the
app), opens the index and the accounts, and connects the server of
`@okfmono/okf-mcp` (`server.ts`, which already builds the `McpServer`
apart from its transport) to the stdio transport of the MCP SDK.

### 5.2 Who the client is

- **With `OKF_API_KEY`** of an agent account: the client is that agent. It
  reads what agents see and writes comments under the name of the agent, as
  over HTTP today.
- **Without a key** (decision 1 of section 11): the client is a guest. It
  gets the reading tools and none of the comment tools, and sees only the
  bundles at the level `everyone`. Whether it may also read comments is the
  guest option on `/settings/access`.

### 5.3 Working beside the app

- The stdio process works also while the app is closed: it reads the data
  directory the app left. It does not read the sources or build the index
  itself; when there is no index yet, its tools say "open the OKF Viewer
  once". This is not a background server: nothing runs until an agent
  starts the process, and it ends with the agent.
- The index is built into a new file and renamed into place
  (`okf-index/schema.ts`, no WAL). The stdio process therefore checks before
  each tool call whether the file was replaced and opens the new one.
- The accounts and comments live in `users/users.sqlite` with WAL, so the
  app and several stdio processes can write comments at the same time.
- The visibility levels and the guest options are files in the data
  directory and are read at each call, as today.

## 6. Agent management and features

### 6.1 The user management becomes agent management

`/users` keeps its code but shows, in desktop mode, only accounts with the
role agent. The page is called **Agents** in the menu.

- Create an agent: name only (no e-mail, no password); the role is fixed.
- Create and revoke API keys, as today, and copy the stdio configuration of
  section 5.1 for Claude Code and Codex.
- Delete or block an agent, as today.
- The roles user and a second admin do not exist in desktop mode.
- Comments of agents show the name of the agent as author; the owner
  moderates, answers and archives them as admin.

### 6.2 Kept unchanged

Start page with folders and their images, bundle start pages, reading pages,
full text search, tags, graph, types, concepts, findings, hazards, embeds,
comments and comment mode, ratings and favorites, style variants OKF and
Playground with the layout editor, extensions, status and reading the
sources again.

### 6.3 Adapted

- **Visibility** (`/settings/visibility`): the levels get new labels in
  both label sets: `everyone` becomes "every MCP client", `signed-in`
  becomes "agents with a key", `admin` becomes "only me". The default stays
  `everyone` (decision 108).
- **Sources** (`/settings/sources`): a directory or zip source is picked
  with the file dialog of the system instead of typing a path; the path is
  stored absolute. Git sources need the program `git` (section 8).
- **Folder images**: upload as today; also by dropping an image on the tile.
- **First launch** (decision 4): an empty library with a start screen "Add
  a folder of bundles", "Open a bundle", "Load the examples". The examples
  and the documentation bundles ship inside the app; the last button seeds
  the library from a library file with absolute paths to them.
- **Plugins**: the install texts for agents (`install.md`, the marketplace)
  name addresses of the web viewer today. Without a server the desktop app
  has no such address, so its plugin pages offer the zip of a plugin for
  download and the steps to install it from that file.

### 6.4 Added by the shell

- Menu: File > Open bundle or folder... (adds a source), Open recent,
  Reload sources, Preferences (data directory); View > zoom, full screen;
  Help > documentation bundle.
- Dropping a folder or a zip on the window adds it as a source.
- Later: opening a `.zip` bundle from the Finder with the app, auto update.

## 7. Native modules and size

- `better-sqlite3` (index, accounts, comments) must be built for the Node
  ABI of Electron with `@electron/rebuild`, for arm64 and x64. The app and
  `mcp-stdio.js` use the same build, because both run on Electron's Node.
- The semantic search (`onnxruntime-node`, `@huggingface/transformers`) is
  left out of the first version (decision 2) and added later as an option
  that downloads the model on request.
- Native modules go into `asarUnpack`, so that Node loads them from disk.

## 8. Data and paths

- Data directory: `<userData>/data` (on macOS
  `~/Library/Application Support/OKF Viewer/data`), the same layout as
  `OKF_DATA` of the web application: `library.json`, the index,
  `users/users.sqlite`, `styles/`, `visibility.json`, fetched sources. A data
  directory of the web application can be copied over (an import in the
  preferences, later).
- The preferences of the shell (window, recent sources) stand in
  `<userData>/desktop.json`, outside the data directory.
- Git sources: the app looks for `git` at start. Without it, adding a Git
  source shows a message; directory and zip sources work without it.
- Tokens of private Git sources stay in the keychain of the system
  (`safeStorage` of Electron) and reach Next.js as the variables
  `OKF_SOURCE_*` it reads today.

## 9. Code layout and packaging

| Path | Content |
| --- | --- |
| `apps/desktop/` (new) | the Electron shell: `src/main.ts` (protocol, window, menus, dialogs), `src/next-host.ts` (Next.js in the utility process and its bridge), `src/mcp-stdio.ts` (the stdio server), `src/preferences.ts`, `electron-builder.yml`, the build script, icons |
| `packages/okf-accounts` | the owner: `configureOwner({ token })`, the third way in `identify()`, `via: "owner"`, the owner protected like the last admin |
| `packages/okf-mcp` | nothing new in the server; maybe a helper that opens the index again when its file was replaced |
| `packages/okf-next` | `OKF_MODE` in `configureInstance()`, the owner created at start, the account pages without passwords, `UsersPage` with agents only, the stdio configuration in place of the HTTP address |
| `apps/bundle-viewer` | the header without sign-in, the hidden pages (404), the new labels in `i18n/en.ts` and `i18n/de.ts` |
| `manuals/okf-viewer-documentation` | a page on the desktop application, its log entry |
| `context/` | status, decisions, inventory, package graph (the new app) |

`apps/desktop` builds `apps/bundle-viewer` and loads its output; only
`mcp-stdio.ts` imports packages (`okf-mcp`, `okf-index`, `okf-accounts`,
`okf-comments`), as an application, so the layers of
`context/package-graph.md` stay as they are.

Packaging with electron-builder: a dmg for macOS, arm64 and x64
(decision 5). The first versions are unsigned: macOS then opens the app
only after the person allows it once in the system settings (Privacy and
Security). Signing and notarization can be added later without changing
the app.

## 10. Steps

| Step | Deliverable | Engineering days |
| --- | --- | ---: |
| D0 | Spike: the protocol `okf-viewer`, Next.js in a utility process behind it (or `next-electron-rsc` in the main process), `better-sqlite3` for Electron; the example library on macOS with pages, server actions, images, downloads and cookies working | 2–3 |
| D1 | Desktop mode and owner: `OKF_MODE`, the owner token from the protocol, the owner created at start, sign-in pages and `/mcp` off; tests in `okf-accounts` and `okf-next` | 1–2 |
| D2 | MCP over stdio: `mcp-stdio.ts`, key or guest, reopening a replaced index, a test with the stdio client of the SDK | 2–3 |
| D3 | Agent management and visibility labels; the stdio configuration to copy | 1 |
| D4 | Shell features: file dialogs, drop of folders and zips, menus, external links, downloads, first launch, preferences, `git` check, tokens in the keychain | 2–3 |
| D5 | Packaging: electron-builder, unsigned dmg for arm64 and x64, a CI job on a macOS runner | 1–2 |
| D6 | Tests and documentation: Playwright against Electron (`_electron.launch`), the manual page, `context/` | 1–2 |
| later | Semantic search as a download, auto update, signing and notarization, Windows and Linux | 3–5 |

About 10–16 days through D6 for one developer.

## 11. Decisions of the user (2026-12-21)

1. **Clients without a key** may read: an MCP client without key reads as a
   guest; writing comments needs an agent key (section 5.2).
2. **Semantic search:** later, not in the first version (section 7).
3. **Background:** no background server. Closing the window quits the app.
   The stdio process of an agent is started by the agent and ends with it
   (section 5.3).
4. **First launch:** an empty library with a start screen and a button
   "Load the examples" (section 6.3).
5. **Platforms:** macOS first, unsigned for now (section 9).
6. **Name:** "OKF Viewer", like the web application.
7. **No server, no port** (answer to the question whether a server is
   needed): Next.js runs inside the app behind its own protocol, MCP over
   stdio (option A of section 2).

## 12. Risks

- **Next.js behind a protocol** is not a setup Next.js documents. The spike
  D0 checks the streaming of server components and actions, cookies on the
  scheme `okf-viewer`, images, downloads and uploads up to the 11 MB of a
  folder image. Fallback: `next-electron-rsc`; last resort: the local
  server of the first draft on a port bound to `127.0.0.1`.
- **Native modules:** every Electron upgrade needs a rebuild of
  `better-sqlite3`; the CI job of D5 builds for both architectures.
- **`ELECTRON_RUN_AS_NODE`:** if a later Electron or a security setting turns
  the fuse `RunAsNode` off, the stdio server needs its own small Node binary
  in the app instead.
- **Index and stdio:** a stdio process started while the app builds the
  index reads the old file until the new one is in place. That is correct
  but may lag by one build.
- **Size:** Electron plus the Next.js output is around 150–250 MB without
  the semantic search; D0 measures it.
