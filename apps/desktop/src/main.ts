/**
 * The main process of the OKF Viewer as a desktop application. It shows one
 * bundle, a folder or a zip file, to the person at the computer, who never
 * signs in. The bundle comes from the menu File, from the start page, or by
 * dropping a folder or a zip file on the window or on the icon of the app.
 *
 * The bundle viewer runs in a utility process (`host.ts`) with
 * `OKF_MODE=desktop` and `OKF_BUNDLE` set to the bundle. It serves on a Unix
 * domain socket in the directory of the application, and the window shows it
 * on the scheme `okf-viewer` (`bridge.ts`). No network port is opened. When
 * another bundle is opened, the viewer starts anew with it.
 *
 * A second bundle can be loaded for its rules (`OKF_RULES`): they count for
 * every bundle that is opened, until the person removes it.
 *
 * The window goes back and forward as a browser does: with the arrows in the
 * header of the viewer, the menu Go, the keyboard and the side buttons of a mouse.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  BrowserWindow,
  Menu,
  app,
  clipboard,
  dialog,
  ipcMain,
  protocol,
  shell,
  utilityProcess,
} from "electron";
import { HOST, ORIGIN, SCHEME, forward } from "./bridge";
import { CookieJar } from "./cookies";
import { mcpPrompt } from "./mcp-config";
import { startPage } from "./start-page";
import { texts } from "./texts";

const NAME = "OKF Viewer";
app.setName(NAME);

protocol.registerSchemesAsPrivileged([
  {
    scheme: SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
      corsEnabled: true,
      codeCache: true,
    },
  },
]);

/** The variables of the viewer the desktop application passes on, for development. */
const PASSED_ON = ["OKF_STYLE", "OKF_REFRESH_SECONDS"];

let viewer: Electron.UtilityProcess | null = null;
/** The bundle the viewer shows now; null shows the start page. */
let shown: string | null = null;
/** The bundle whose rules count for the shown one; null without one. */
let rules: string | null = null;
let window: BrowserWindow | null = null;
let quitting = false;
/** A path the system handed over before the app was ready (`open-file`). */
let pending: string | null = null;

/** Where the standalone output of the bundle viewer lies. */
function serverDirectory(): string {
  return app.isPackaged
    ? path.join(process.resourcesPath, "server")
    : path.join(__dirname, "..", "build", "server");
}

function dataDirectory(): string {
  return process.env.OKF_DATA?.trim() || path.join(app.getPath("userData"), "data");
}

/** Where the viewer serves: a socket file, on Windows a named pipe with a new name each launch. */
const pipeName = `\\\\.\\pipe\\okf-viewer-${crypto.randomBytes(12).toString("hex")}`;
const socketPath = () =>
  process.platform === "win32" ? pipeName : path.join(app.getPath("userData"), "viewer.sock");
const stateFile = () => path.join(app.getPath("userData"), "state.json");

/** What the app keeps between two starts: the bundle opened last and the one with the rules. */
type State = { bundle?: string; rules?: string };

function readState(): State {
  try {
    const { bundle, rules } = JSON.parse(fs.readFileSync(stateFile(), "utf8")) as Record<
      string,
      unknown
    >;
    return {
      ...(typeof bundle === "string" && { bundle }),
      ...(typeof rules === "string" && { rules }),
    };
  } catch {
    return {};
  }
}

/** Changes what the app keeps; `undefined` forgets a value. */
function remember(change: State): void {
  const state = { ...readState(), ...change };
  fs.writeFileSync(stateFile(), `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 });
}

/** The bundle opened last, if it is still there. */
function lastBundle(): string | null {
  const named = process.env.OKF_BUNDLE?.trim();
  if (named) return path.resolve(named);
  const { bundle } = readState();
  return bundle && opensAsBundle(bundle) ? bundle : null;
}

/** The bundle with the rules, also when it is gone: the page of the rules then says so. */
function lastRules(): string | null {
  const named = process.env.OKF_RULES?.trim();
  return named ? path.resolve(named) : (readState().rules ?? null);
}

/** A folder or a zip file. Whether it follows OKF the viewer says in its findings. */
function opensAsBundle(file: string): boolean {
  try {
    const stat = fs.statSync(file);
    return stat.isDirectory() || (stat.isFile() && file.toLowerCase().endsWith(".zip"));
  } catch {
    return false;
  }
}

/**
 * What the viewer needs of the environment of the app: the search path and
 * the home, on Windows also the directories of the system and of the user.
 */
function systemEnvironment(): Record<string, string> {
  const names = ["PATH", "HOME", "LANG", "TMPDIR"];
  if (process.platform === "win32") {
    names.push(
      "Path",
      "PATHEXT",
      "SystemRoot",
      "windir",
      "ComSpec",
      "TEMP",
      "TMP",
      "USERPROFILE",
      "APPDATA",
      "LOCALAPPDATA",
    );
  }
  const env: Record<string, string> = {};
  for (const name of names) {
    const value = process.env[name];
    if (value) env[name] = value;
  }
  return env;
}

/**
 * The layout of the start page: the one the person chose in the viewer,
 * which the cookie of the window holds, else the one of `OKF_STYLE`.
 */
function startLayout(jar: CookieJar): string {
  return jar.get("okf-style") ?? process.env.OKF_STYLE?.trim() ?? "okf";
}

/** Starts the viewer on a bundle and resolves when it listens on its socket. */
function startViewer(bundle: string): Promise<void> {
  const appDir = path.join(serverDirectory(), "apps", "bundle-viewer");
  const env: Record<string, string> = {
    ...systemEnvironment(),
    OKF_APP_DIR: appDir,
    OKF_SOCKET: socketPath(),
    OKF_DATA: dataDirectory(),
    OKF_MODE: "desktop",
    OKF_BUNDLE: bundle,
    ...(rules && { OKF_RULES: rules }),
    // The viewer looks for changes of the bundle every few seconds, not every minute.
    OKF_REFRESH_SECONDS: "5",
    NODE_ENV: "production",
  };
  for (const name of PASSED_ON) {
    const value = process.env[name];
    if (value) env[name] = value;
  }
  fs.mkdirSync(env.OKF_DATA, { recursive: true });
  // The library of the app holds the one bundle and the one with the rules. It is written
  // anew at every start, so that no copy from an earlier start or an earlier
  // version of the app can keep showing another bundle.
  for (const name of ["library.json", "library-seed.json", "library.previous.json"]) {
    fs.rmSync(path.join(env.OKF_DATA, name), { force: true });
  }

  const child = utilityProcess.fork(path.join(__dirname, "host.cjs"), [], {
    env,
    serviceName: NAME,
    stdio: "inherit",
  });
  viewer = child;
  return new Promise<void>((resolve, reject) => {
    child.on("message", (message: { ready?: boolean; error?: string }) => {
      if (message?.ready) resolve();
      if (message?.error) reject(new Error(message.error));
    });
    child.on("exit", (code) => {
      if (viewer === child) viewer = null;
      reject(new Error(`The viewer stopped with code ${code}.`));
      if (!quitting && viewer === null && shown === bundle) {
        shown = null;
        dialog.showErrorBox(NAME, texts().stopped.replace("{code}", String(code)));
        if (window) void showFresh();
      }
    });
  });
}

/** Stops the viewer and waits until it has gone. */
function stopViewer(): Promise<void> {
  const child = viewer;
  if (!child) return Promise.resolve();
  viewer = null;
  return new Promise((resolve) => {
    // A viewer that does not end within a few seconds is ended by force.
    const force = setTimeout(() => {
      if (child.pid) {
        try {
          process.kill(child.pid, "SIGKILL");
        } catch {
          // It has gone meanwhile.
        }
      }
      resolve();
    }, 4000);
    child.once("exit", () => {
      clearTimeout(force);
      resolve();
    });
    child.kill();
  });
}

/** Shows the start page again and forgets the bundle. */
async function closeBundle(): Promise<void> {
  shown = null;
  await stopViewer();
  remember({ bundle: undefined });
  await showFresh();
}

/**
 * Loads the start of the app anew, without pages kept from the bundle before.
 * The way back ends here, since the pages visited before belong to a viewer that
 * has stopped.
 */
async function showFresh(page = "/"): Promise<void> {
  if (!window) {
    window = openWindow();
    return;
  }
  await window.webContents.session.clearCache();
  await window.loadURL(`${ORIGIN}${page}`);
  window?.webContents.navigationHistory.clear();
  tellHistory();
}

/** Where the window can go from the page it shows. */
function historyState(): { back: boolean; forward: boolean } {
  const history = window?.webContents.navigationHistory;
  return { back: history?.canGoBack() ?? false, forward: history?.canGoForward() ?? false };
}

/** Goes one page back or forward, if there is one. */
function go(way: "back" | "forward"): void {
  const history = window?.webContents.navigationHistory;
  if (!history || !historyState()[way]) return;
  if (way === "back") history.goBack();
  else history.goForward();
}

/** Tells the menu and the arrows in the header where the window can go. */
function tellHistory(): void {
  const state = historyState();
  for (const way of ["back", "forward"] as const) {
    const item = Menu.getApplicationMenu()?.getMenuItemById(way);
    if (item) item.enabled = state[way];
  }
  window?.webContents.send("okf:history", state);
}

/** Shows another bundle, at its start or at a page: the viewer starts anew with it. */
async function openBundle(file: string, page = "/"): Promise<void> {
  const bundle = path.resolve(file);
  if (!opensAsBundle(bundle)) {
    dialog.showErrorBox(NAME, texts().notABundle.replace("{path}", bundle));
    return;
  }
  shown = null;
  await stopViewer();
  try {
    await startViewer(bundle);
  } catch (error) {
    console.error("The viewer could not start:", error);
    dialog.showErrorBox(NAME, `${texts().notStarted}\n\n${String(error)}`);
    await showFresh();
    return;
  }
  shown = bundle;
  remember({ bundle });
  app.addRecentDocument(bundle);
  await showFresh(page);
}

/**
 * Loads another bundle for its rules, or none. The viewer starts anew and shows
 * the page of the rules; without an open bundle a message says what was chosen.
 */
async function useRules(file: string | null): Promise<void> {
  const chosen = file && path.resolve(file);
  if (chosen && !opensAsBundle(chosen)) {
    dialog.showErrorBox(NAME, texts().notABundle.replace("{path}", chosen));
    return;
  }
  rules = chosen;
  remember({ rules: chosen ?? undefined });
  setMenu();
  if (shown) {
    await openBundle(shown, "/settings/rules");
  } else if (chosen) {
    const options = { type: "info" as const, message: chosen, detail: texts().rulesLoaded };
    await (window ? dialog.showMessageBox(window, options) : dialog.showMessageBox(options));
  }
}

/** Opens the bundle the person chooses. */
async function choose(kind: "directory" | "zip"): Promise<void> {
  const file = await askFor(kind);
  if (file) await openBundle(file);
}

/** Loads the bundle the person chooses for its rules. */
async function chooseRules(kind: "directory" | "zip"): Promise<void> {
  const file = await askFor(kind);
  if (file) await useRules(file);
}

/** The file dialog for a folder or a zip file; null when it is cancelled. */
async function askFor(kind: "directory" | "zip"): Promise<string | null> {
  const options: Electron.OpenDialogOptions =
    kind === "zip"
      ? { properties: ["openFile"], filters: [{ name: "Zip", extensions: ["zip"] }] }
      : { properties: ["openDirectory"] };
  const result = window
    ? await dialog.showOpenDialog(window, options)
    : await dialog.showOpenDialog(options);
  return result.canceled ? null : (result.filePaths[0] ?? null);
}

/** How an agent starts the MCP server of the app, to copy into its configuration. */
async function showMcp(): Promise<void> {
  const t = texts();
  const prompt = mcpPrompt(t.mcpPrompt, {
    command: process.execPath,
    script: path.join(serverDirectory(), "mcp-stdio.cjs"),
    data: process.env.OKF_DATA?.trim() || null,
  });
  const options: Electron.MessageBoxOptions = {
    type: "info",
    message: t.mcpTitle,
    detail: `${t.mcpText}\n\n${prompt}`,
    buttons: [t.copyPrompt, t.close],
    defaultId: 0,
    cancelId: 1,
  };
  const { response } = window
    ? await dialog.showMessageBox(window, options)
    : await dialog.showMessageBox(options);
  if (response === 0) clipboard.writeText(prompt);
}

function setMenu(): void {
  const t = texts();
  const mac = process.platform === "darwin";
  const { back, forward } = historyState();
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      ...(mac ? [{ role: "appMenu" as const }] : []),
      {
        label: t.file,
        submenu: [
          {
            label: t.openFolder,
            accelerator: "CmdOrCtrl+O",
            click: () => void choose("directory"),
          },
          {
            label: t.openZip,
            accelerator: "CmdOrCtrl+Shift+O",
            click: () => void choose("zip"),
          },
          {
            label: t.closeBundle,
            accelerator: "CmdOrCtrl+Shift+W",
            click: () => void closeBundle(),
          },
          {
            label: t.ruleBundle,
            submenu: [
              { label: rules ? path.basename(rules) : t.noRuleBundle, enabled: false },
              { type: "separator" },
              { label: t.rulesFolder, click: () => void chooseRules("directory") },
              { label: t.rulesZip, click: () => void chooseRules("zip") },
              { label: t.removeRules, enabled: !!rules, click: () => void useRules(null) },
            ],
          },
          ...(mac
            ? [
                {
                  role: "recentDocuments" as const,
                  submenu: [{ role: "clearRecentDocuments" as const }],
                },
              ]
            : []),
          { type: "separator" },
          { label: t.mcpMenu, click: () => void showMcp() },
          { type: "separator" },
          mac ? { role: "close" } : { role: "quit" },
        ],
      },
      { role: "editMenu" },
      {
        label: t.view,
        submenu: [
          { role: "reload" },
          { type: "separator" },
          { role: "resetZoom" },
          { role: "zoomIn" },
          { role: "zoomOut" },
          { type: "separator" },
          { role: "togglefullscreen" },
        ],
      },
      {
        label: t.go,
        submenu: [
          {
            id: "back",
            label: t.back,
            // On a Mac the preload script adds Cmd with an arrow, which a text field keeps.
            accelerator: mac ? "Cmd+[" : "Alt+Left",
            enabled: back,
            click: () => go("back"),
          },
          {
            id: "forward",
            label: t.forward,
            accelerator: mac ? "Cmd+]" : "Alt+Right",
            enabled: forward,
            click: () => go("forward"),
          },
        ],
      },
      { role: "windowMenu" },
    ]),
  );
}

function openWindow(): BrowserWindow {
  const created = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 720,
    minHeight: 480,
    title: NAME,
    show: false,
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });
  created.once("ready-to-show", () => created.show());
  created.on("closed", () => {
    if (window === created) window = null;
  });

  // Within the viewer the window navigates; everything else opens in the browser.
  created.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(`${ORIGIN}/`) && url !== ORIGIN) {
      event.preventDefault();
      openOutside(url);
    }
  });
  created.webContents.setWindowOpenHandler(({ url }) => {
    openOutside(url);
    return { action: "deny" };
  });
  // Next.js moves within the page, a full load makes a new one: both change the way back.
  created.webContents.on("did-navigate", tellHistory);
  created.webContents.on("did-navigate-in-page", tellHistory);
  created.loadURL(`${ORIGIN}/`);
  return created;
}

function openOutside(url: string): void {
  if (/^(https?|mailto):/i.test(url)) void shell.openExternal(url);
}

/** Whether a message comes from a page of the app. */
const fromApp = (event: Electron.IpcMainEvent | Electron.IpcMainInvokeEvent) =>
  event.senderFrame?.url.startsWith(`${ORIGIN}/`) ?? false;

// The start page asks for the file dialog; a page hands over what was dropped on it.
ipcMain.handle("okf:choose", async (event, kind: unknown) => {
  if (fromApp(event)) await choose(kind === "zip" ? "zip" : "directory");
});
// The page of the rules loads a bundle for its rules or takes it away.
ipcMain.handle("okf:choose-rules", async (event, kind: unknown) => {
  if (fromApp(event)) await chooseRules(kind === "zip" ? "zip" : "directory");
});
ipcMain.handle("okf:remove-rules", async (event) => {
  if (fromApp(event)) await useRules(null);
});
// The arrows in the header, the keyboard and the side buttons of a mouse.
ipcMain.handle("okf:history", (event) =>
  fromApp(event) ? historyState() : { back: false, forward: false },
);
ipcMain.on("okf:go", (event, way: unknown) => {
  if (fromApp(event) && (way === "back" || way === "forward")) go(way);
});
ipcMain.on("okf:open", (event, file: unknown) => {
  if (fromApp(event) && typeof file === "string" && file) void openBundle(file);
});
// The print view of a map saves itself as a PDF file instead of the dialog to print.
ipcMain.handle("okf:pdf", async (event, title: unknown) => {
  if (!fromApp(event)) return false;
  return savePdf(event.sender, typeof title === "string" ? title : "");
});

/**
 * Saves the page as a PDF file where the person chooses, with the size of the
 * pages the print view sets. Whether a file was written.
 */
async function savePdf(contents: Electron.WebContents, title: string): Promise<boolean> {
  const name = `${title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "map"}.pdf`;
  const options: Electron.SaveDialogOptions = {
    defaultPath: path.join(app.getPath("documents"), name),
    filters: [{ name: "PDF", extensions: ["pdf"] }],
  };
  const result = window
    ? await dialog.showSaveDialog(window, options)
    : await dialog.showSaveDialog(options);
  if (result.canceled || !result.filePath) return false;
  const pdf = await contents.printToPDF({ preferCSSPageSize: true, printBackground: true });
  fs.writeFileSync(result.filePath, pdf);
  shell.showItemInFolder(result.filePath);
  return true;
}

// A folder or a zip file dropped on the icon of the app, or opened with it in the Finder.
app.on("open-file", (event, file) => {
  event.preventDefault();
  if (app.isReady()) void openBundle(file);
  else pending = file;
});

/** A folder or zip file named on the command line, as Windows and Linux hand it to the app. */
function namedOnCommandLine(argv: string[]): string | null {
  // During development the arguments name the directory of the app itself.
  if (!app.isPackaged) return null;
  const args = argv.slice(1).filter((a) => !a.startsWith("-"));
  const last = args.at(-1);
  return last && opensAsBundle(last) ? path.resolve(last) : null;
}

// One app at a time: a second start hands its bundle to the first.
if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", (_event, argv) => {
  const file = namedOnCommandLine(argv);
  if (file) void openBundle(file);
  if (window?.isMinimized()) window.restore();
  window?.focus();
});

app.on("window-all-closed", () => app.quit());

app.on("before-quit", () => {
  quitting = true;
  viewer?.kill();
});

app.whenReady().then(async () => {
  rules = lastRules();
  setMenu();
  const jar = new CookieJar(path.join(app.getPath("userData"), "cookies.json"));
  // A script of the viewer that keeps a choice in a cookie of its own (`okf-…`)
  // hands it over here: Chromium keeps no cookies for the protocol of the app.
  ipcMain.on("okf:cookie", (event, line: unknown) => {
    if (fromApp(event) && typeof line === "string" && /^okf-[\w-]+=/.test(line)) {
      jar.take([line]);
    }
  });
  protocol.handle(SCHEME, (request) => {
    if (new URL(request.url).host !== HOST) return new Response(null, { status: 404 });
    // Without a bundle, or while the viewer starts, every page is the start page.
    if (!shown || !viewer) {
      return new Response(startPage(texts(), startLayout(jar)), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
    return forward(request, { socket: socketPath(), jar }).catch(
      (error: unknown) =>
        new Response(`The viewer did not answer: ${String(error)}`, {
          status: 502,
          headers: { "content-type": "text/plain; charset=utf-8" },
        }),
    );
  });
  const first = pending ?? namedOnCommandLine(process.argv) ?? lastBundle();
  pending = null;
  if (first) await openBundle(first);
  if (!window) window = openWindow();
});
