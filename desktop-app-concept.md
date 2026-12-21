# Concept: the OKF Viewer as a desktop application (Electron)

Status: proposal, 2026-12-21, on top of `3e4dfd3`. Nothing here is built yet.
The user answered the questions of section 11 on 2026-12-21; the concept
follows those answers.

## 1. Goal

A desktop application named **OKF Viewer**, for macOS first (Windows and
Linux later, if at all), that does what the
OKF Viewer of `apps/bundle-viewer` does, for one person on one computer:

- The person at the computer is always the admin. There is no sign-in, no
  sign-up, no password, no passkey and no e-mail.
- The user management stays only for agents: the admin creates accounts with
  the role agent and their API keys, and agents read and comment over MCP.
- Everything else (library, folders, sources, reading, search, tags, graph,
  types, concepts, findings, hazards, embeds, comments, ratings, style
  variants, extensions, plugins, status) works as in the web application.

The web application stays as it is. The desktop application is a second way
to run the same code, not a fork of it.

## 2. Options considered

| Option | What it means | Verdict |
| --- | --- | --- |
| A. Electron shell around the Next.js server | The main process starts the standalone server of `apps/bundle-viewer` on the loopback interface and a window shows it. | **Recommended.** Reuses every page, server component, server action, route and package. The new code is the shell and a desktop mode. |
| B. Static export plus IPC | The pages are exported as static files, the server work moves into the main process behind IPC. | Rejected. The viewer is built on server components, server actions and route handlers (`/mcp`, `/api/*`, `/media/*`, `/plugins/*`). A static export would mean rewriting most of `@okfmono/okf-next` and every page. |
| C. Tauri or another shell | A smaller shell with a Node sidecar. | Out of scope: the user asked for Electron, and the sidecar would be option A with more parts. |

The rest of this concept describes option A.

## 3. Architecture

```
+------------------------- Electron app ---------------------------+
|                                                                  |
|  main process (apps/desktop/src/main.ts)                         |
|   - picks the port, makes the launch token, starts the server    |
|   - BrowserWindow -> http://127.0.0.1:<port>                     |
|   - adds the header x-okf-owner: <token> to the window's requests|
|   - menus, file dialogs, drag and drop, external links           |
|        |                                                         |
|        | utilityProcess.fork(server.js, env)                     |
|        v                                                         |
|  server process: Next.js standalone server of apps/bundle-viewer |
|   OKF_MODE=desktop, OKF_DATA=<userData>/data, HOSTNAME=127.0.0.1 |
|   - pages, actions, routes, index, accounts, comments, MCP       |
+------------------------------------------------------------------+
            ^                                   ^
            | window (owner = admin)            | agents with API key
            |                                   | (Claude Code, Codex ...)
                     http://127.0.0.1:<port>/mcp
```

### 3.1 The server process

- Built exactly like the image of `docker/Dockerfile`: `next build` with
  `output: "standalone"`, then `.next/static` and `public/` copied next to
  `server.js`.
- Started by the main process with `utilityProcess.fork()`, so that it runs
  on the Node of Electron, off the main thread, and dies with the app.
- Environment set by the main process:
  - `OKF_MODE=desktop` (new, section 4),
  - `OKF_DATA=<app.getPath("userData")>/data`,
  - `HOSTNAME=127.0.0.1`, `PORT=<port>`, `OKF_URL=http://127.0.0.1:<port>`,
  - `OKF_OWNER_TOKEN=<random per launch>` (new, section 4.1),
  - `NODE_ENV=production`, `NEXT_TELEMETRY_DISABLED=1`,
  - optionally `OKF_EMBEDDING_MODEL` when the person switches on the
    semantic search (section 7).
- The main process waits until `GET /status` (or a small health route)
  answers, then shows the window. Until then a splash window.
- On quit the main process ends the server process and waits for it, so
  that SQLite closes its files cleanly.

### 3.2 The port

A fixed default port (proposal: 3383, one above the development server) so
that the MCP address an agent was given stays the same across launches. If
it is taken, the app tries the next ports and shows the new MCP address on
the agents page. The port can be set in the preferences.

### 3.3 The window

- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, no
  preload API in the first version: the pages need nothing from Node.
- Navigation is allowed only within `http://127.0.0.1:<port>`. Every other
  link and every `window.open` goes to the default browser
  (`shell.openExternal`).
- Downloads (plugin zips, exports) use the save dialog of the system.
- Window size and position are kept between launches.

## 4. Desktop mode in the code

One switch, `OKF_MODE=desktop`, read once in `configureInstance()` of
`@okfmono/okf-next`, changes what the application does. Without it nothing
changes for the web application.

### 4.1 The owner: always admin, without signing in

- On the first launch the server creates one account with the role admin,
  the **owner**. Name: the user name of the computer, changeable on the
  account page. It has no password and no passkey, so it cannot sign in
  through a form.
- `identify()` of `@okfmono/okf-accounts/users` gets a third way besides the
  session and the API key: a request with the header `x-okf-owner` equal to
  `OKF_OWNER_TOKEN` is the owner (`via: "owner"`). The token is random per
  launch and known only to the main process and the server process.
- The main process sets the header on every request of the window through
  `session.defaultSession.webRequest.onBeforeSendHeaders`, filtered to the
  origin of the server. Server actions, routes, images and the page data of
  Next.js all carry it, because they all go through this session.
- The rule for the account stays in `@okfmono/okf-accounts` (it decides who
  may do what); the application only hands it the token through a
  configuration, as with `configureGuests()`.
- The owner cannot be deleted, banned or demoted (`protectLastAdmin()`
  already guards the last admin; the owner is always guarded).

### 4.2 Who else can reach the server

The server listens on `127.0.0.1` only, so no other computer reaches it.
Other programs on the same computer can.

- **Agents** come with an API key, as today: `identify()` is unchanged for
  them, MCP keeps its limits per agent account.
- **Requests without key or token** (a browser tab on the same computer,
  another program, a local agent without key) are guests, and a guest may
  read (decided, 11.1): the pages, the API and the read tools of MCP. So a
  local agent can start without a key. In desktop mode the MCP route
  therefore accepts a request without key as a guest with the permission
  `read` only: it gets the reading tools and none of the comment tools, and
  it sees only bundles at the level `everyone`. A guest has one shared
  request limit for MCP. Commenting over MCP still needs an agent key.
- Requests whose `Host` header is not `127.0.0.1:<port>` or
  `localhost:<port>` are refused, against DNS rebinding from a web page in a
  browser.

### 4.3 What desktop mode switches off

| Web application | Desktop mode |
| --- | --- |
| `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` | not served (404); the header shows no sign-in |
| Passwords, passkeys, sessions of Better Auth | not used by the owner; Better Auth stays for the API keys |
| `OKF_SETUP_TOKEN`, the first admin from the form | not needed: the owner is created at the first launch |
| `OKF_SIGN_UP`, e-mail (`OKF_SMTP_*`), captcha | ignored, always off |
| `OKF_TRUSTED_ORIGINS`, sign-in limits | not needed; the limits of MCP stay |
| `/settings/access` (what guests may) | kept: the admin decides whether keyless local programs may also read comments (11.1) |
| Welcome cookie of `proxy.ts` | replaced by "first launch" (the welcome page once, then remembered in the data directory) |
| `/account`: password, passkeys, sign out | only the name and the language remain |

## 5. The user management becomes agent management

`/users` keeps its code but shows, in desktop mode, only accounts with the
role agent. The page is renamed **Agents** in the menu.

- Create an agent: name only (no e-mail, no password). The role is fixed to
  agent; the choice of role is not shown.
- Create and revoke API keys, as today. The page shows the MCP address
  `http://127.0.0.1:<port>/mcp` and a ready configuration for Claude Code
  and Codex (the text the page already builds from `mainOrigin()`).
- Delete or block an agent, as today.
- The roles user and a second admin do not exist in desktop mode.
- Comments of agents show the name of the agent as author, as today; the
  owner moderates, answers and archives them as admin.

## 6. Features: kept, adapted, added

### 6.1 Kept unchanged

Start page with folders and their images, bundle start pages, reading pages,
search (full text, and semantic when switched on), tags, graph, types,
concepts, findings, hazards, embeds, comments and comment mode, ratings and
favorites, style variants OKF and Playground with the layout editor,
extensions, plugins and their downloads, status and reading the sources
again, `llms.txt`, `agents.md`, `openapi.json`, MCP.

### 6.2 Adapted

- **Visibility** (`/settings/visibility`): there is only one person, so the
  levels get new labels in both label sets: `everyone` becomes "every
  program on this computer", `signed-in` becomes "agents with a key",
  `admin` becomes "only me". The default stays `everyone`
  (decision 108), so a keyless local agent sees a new bundle until the
  owner hides it.
- **Sources** (`/settings/sources`): a directory or zip source is picked
  with the file dialog of the system instead of typing a path; the path is
  stored absolute. Git sources need the program `git` (section 8).
- **Folder images**: upload as today; also by dropping an image on the tile.
- **First launch** (decided, 11.4): an empty library with a start screen
  "Add a folder of bundles", "Open a bundle", "Load the examples". The
  examples and the documentation bundles ship inside the app, and the last
  button seeds the library from a library file with absolute paths to them.

### 6.3 Added by the shell

- Menu: File > Open bundle or folder... (adds a source), Open recent,
  Reload sources (`/sync`), Preferences (port, data directory, semantic
  search); View > zoom, full screen; Help > documentation bundle.
- Dropping a folder or a zip on the window adds it as a source.
- Open a `.zip` bundle from the Finder with the app (file association,
  later).
- Optional later: auto update (electron-updater).
- No tray and no background server (decided, 11.3): closing the last
  window quits the app on macOS too, and with it the MCP server. An agent
  reaches MCP only while the viewer is open.

## 7. Native modules and size

The server uses two native modules:

- `better-sqlite3` (index, accounts, comments, embeddings): must be built
  for the Node ABI of Electron with `@electron/rebuild`, for each platform
  and architecture.
- `onnxruntime-node` with `@huggingface/transformers` (semantic search, only
  with `OKF_EMBEDDING_MODEL`): large, and `next.config.ts` traces its binding
  only for Linux (`outputFileTracingIncludes` for `/mcp`). The desktop build
  needs the darwin binding in that list.

Decided (11.2): the first version ships without the semantic search and
without `onnxruntime-node`; it is added in a later step as an option that
downloads the model on request.

Both modules go into `asarUnpack`, so that Node can load them from disk.

## 8. Data and paths

- Data directory: `<userData>/data` (on macOS
  `~/Library/Application Support/OKF Viewer/data`), the same layout as
  `OKF_DATA` of the web application: `library.json`, the index,
  `users/users.sqlite`, `styles/`, `visibility.json`, fetched sources. A
  data directory of the web application can therefore be copied over and
  opened (an import in the preferences, later).
- The preferences of the shell (port, window, recent sources) stand in
  `<userData>/desktop.json`, outside the data directory of the server.
- Git sources: the app looks for `git` at start. Without it, adding a Git
  source shows a message; directory and zip sources work without it.
  Bundling a `git` is not proposed.
- Tokens of private Git sources: today they come from environment variables
  `OKF_SOURCE_*`. The desktop app keeps them in the keychain of the system
  (`safeStorage` of Electron) and passes them to the server process as these
  variables at start.

## 9. Code layout

| Path | Content |
| --- | --- |
| `apps/desktop/` (new) | the Electron shell: `src/main.ts` (server process, window, header of the owner, menus, dialogs), `src/preferences.ts`, `electron-builder.yml`, the build script that runs `next build` of `apps/bundle-viewer` and copies the standalone output, icons |
| `packages/okf-accounts` | the owner: `configureOwner({ token })`, the third way in `identify()`, `via: "owner"`, the owner protected like the last admin |
| `packages/okf-mcp`, `okf-next/mcp-route` | in desktop mode a request without key is served as a guest: read tools only, scope `everyone`, one shared limit |
| `packages/okf-next` | `OKF_MODE` in `configureInstance()`, the owner created at start, the account pages without passwords in desktop mode, `UsersPage` with agents only |
| `apps/bundle-viewer` | the header without sign-in, the hidden pages (404), the new labels in `i18n/en.ts` and `i18n/de.ts`, the `Host` check, the darwin binding in `next.config.ts` |
| `manuals/okf-viewer-documentation` | a page on the desktop application, its log entry |
| `context/` | status, decisions, inventory, package graph (the new app) |

`apps/desktop` imports nothing of the packages: it only starts the built
server. So the layers of `context/package-graph.md` stay as they are.

Packaging with electron-builder: a dmg for macOS, arm64 and x64 (decided,
11.5: macOS first). The first versions are unsigned: macOS then opens the
app only after the person allows it once in the system settings (Privacy
and Security). Signing and notarization with an Apple Developer ID can be
added later without changing the app.

## 10. Steps

| Step | Deliverable | Engineering days |
| --- | --- | ---: |
| D0 | Spike: `apps/desktop` starts the standalone server in a utility process and shows it in a window; `better-sqlite3` rebuilt for Electron; runs on macOS with the example library | 1–2 |
| D1 | Desktop mode and owner: `OKF_MODE`, `OKF_OWNER_TOKEN`, the header from the main process, the owner created at start, sign-in pages off, `Host` check, MCP for keyless guests (read only); tests in `okf-accounts`, `okf-mcp` and `okf-next` | 2–3 |
| D2 | Agent management: `/users` as Agents, agent without e-mail, the MCP address with the fixed port, the visibility labels | 1–2 |
| D3 | Shell features: file dialogs for sources, drop of folders and zips, menus, external links, downloads, first launch, preferences, `git` check, tokens in the keychain | 2–3 |
| D4 | Packaging: electron-builder, unsigned dmg for arm64 and x64, CI job on a macOS runner that builds the app | 1–2 |
| D5 | Tests and documentation: Playwright against Electron (`_electron.launch`), the manual page, `context/` | 1–2 |
| D6 (optional) | Semantic search as a download, auto update, signing and notarization, Windows and Linux | 3–5 |

About 8–14 days through D5 for one developer.

## 11. Decisions of the user (2026-12-21)

1. **Guests:** yes, programs on the same computer may read without an API
   key, over the pages, the API and MCP (section 4.2). Writing comments
   still needs an agent key.
2. **Semantic search:** later, not in the first version (section 7).
3. **Background:** no. Closing the window quits the app and the MCP server
   (section 6.3).
4. **First launch:** an empty library with a start screen and a button
   "Load the examples", as proposed (section 6.2).
5. **Platforms:** macOS first. Nothing was said about an Apple Developer
   ID, so the first versions are unsigned (section 9).
6. **Name:** "OKF Viewer", like the web application.

## 12. Risks

- **Native modules:** every Electron upgrade needs a rebuild of
  `better-sqlite3` (and of `onnxruntime-node` later). The CI job of D4 must
  build on each target platform.
- **Next.js in a utility process** is not a documented setup of Next.js. The
  spike D0 shows whether the standalone server runs there unchanged; the
  fallback is a child process with `ELECTRON_RUN_AS_NODE=1`.
- **Header of the owner:** a request the main process does not see (none is
  known today) would arrive as a guest: it could read, but not act as admin. The spike checks
  server actions, image requests, the page data and the downloads.
- **Size:** Electron plus Next.js standalone is around 150–250 MB before the
  semantic search. Acceptable for a desktop tool, but worth measuring in D0.
