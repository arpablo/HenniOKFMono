/**
 * The main process of the OKF Viewer as a desktop application. It starts the
 * bundle viewer in a utility process (`host.ts`), which serves it on a Unix
 * domain socket in the directory of the application, and shows it in a
 * window on the scheme `okf-viewer`. No network port is opened.
 *
 * Every request of the window goes through `protocol.handle()` to the
 * socket (`bridge.ts`) and carries the token of the owner, a new one for
 * every launch: the viewer treats such a request as the person at the
 * computer, its admin.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  BrowserWindow,
  Menu,
  app,
  dialog,
  ipcMain,
  protocol,
  shell,
  utilityProcess,
} from "electron";
import { HOST, ORIGIN, SCHEME, forward } from "./bridge";
import { CookieJar } from "./cookies";

app.setName("OKF Viewer");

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

/** The header and the token by which the viewer knows the owner. */
const OWNER_HEADER = "x-okf-owner";
const ownerToken = crypto.randomBytes(32).toString("base64url");

/** The variables of the viewer the desktop application passes on, for development. */
const PASSED_ON = ["OKF_LIBRARY", "OKF_BUNDLE", "OKF_STYLE", "OKF_REFRESH_SECONDS"];

let viewer: Electron.UtilityProcess | null = null;
let quitting = false;

/** Where the standalone output of the bundle viewer lies. */
function serverDirectory(): string {
  return app.isPackaged
    ? path.join(process.resourcesPath, "server")
    : path.join(__dirname, "..", "build", "server");
}

function dataDirectory(): string {
  return process.env.OKF_DATA?.trim() || path.join(app.getPath("userData"), "data");
}

/** Where the examples lie: inside the application, or in the repository during development. */
function examplesLibrary(): string {
  return app.isPackaged
    ? path.join(process.resourcesPath, "library", "examples", "library.json")
    : path.join(__dirname, "..", "..", "..", "examples", "library.json");
}

/**
 * On the first start, without a library and without one named in the
 * environment, an empty library: the start page then offers to add a
 * folder, a zip file or the examples.
 */
function seedEmptyLibrary(data: string): void {
  const file = path.join(data, "library.json");
  if (process.env.OKF_LIBRARY || process.env.OKF_BUNDLE || fs.existsSync(file)) return;
  fs.writeFileSync(file, `${JSON.stringify({ sources: [], folders: [] }, null, 2)}\n`, {
    mode: 0o600,
  });
}

/** Starts the viewer and resolves when it listens on its socket. */
function startViewer(socket: string): Promise<void> {
  const appDir = path.join(serverDirectory(), "apps", "bundle-viewer");
  const env: Record<string, string> = {
    PATH: process.env.PATH ?? "",
    HOME: process.env.HOME ?? "",
    OKF_APP_DIR: appDir,
    OKF_SOCKET: socket,
    OKF_DATA: dataDirectory(),
    OKF_MODE: "desktop",
    OKF_OWNER_TOKEN: ownerToken,
    // What the agents page shows as the command of the MCP server over stdio.
    OKF_DESKTOP_COMMAND: process.execPath,
    OKF_DESKTOP_MCP: path.join(serverDirectory(), "mcp-stdio.cjs"),
    OKF_DESKTOP_EXAMPLES: examplesLibrary(),
    NODE_ENV: "production",
  };
  for (const name of PASSED_ON) {
    const value = process.env[name];
    if (value) env[name] = value;
  }
  for (const [name, value] of Object.entries(process.env)) {
    if (name.startsWith("OKF_SOURCE_") && value) env[name] = value;
  }
  fs.mkdirSync(env.OKF_DATA, { recursive: true });
  seedEmptyLibrary(env.OKF_DATA);
  // The viewer looks for changes of the library every few seconds, not every minute.
  env.OKF_REFRESH_SECONDS ??= "5";

  const child = utilityProcess.fork(path.join(__dirname, "host.cjs"), [], {
    env,
    serviceName: "OKF Viewer",
    stdio: "inherit",
  });
  viewer = child;
  return new Promise<void>((resolve, reject) => {
    child.on("message", (message: { ready?: boolean; error?: string }) => {
      if (message?.ready) resolve();
      if (message?.error) reject(new Error(message.error));
    });
    child.on("exit", (code) => {
      viewer = null;
      if (!quitting) {
        reject(new Error(`The viewer stopped with code ${code}.`));
        if (BrowserWindow.getAllWindows().length) {
          dialog.showErrorBox("OKF Viewer", `The viewer stopped with code ${code}.`);
          app.quit();
        }
      }
    });
  });
}

function openWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 720,
    minHeight: 480,
    title: "OKF Viewer",
    show: false,
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });
  window.once("ready-to-show", () => window.show());

  // Within the viewer the window navigates; everything else opens in the browser.
  window.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(`${ORIGIN}/`) && url !== ORIGIN) {
      event.preventDefault();
      openOutside(url);
    }
  });
  window.webContents.setWindowOpenHandler(({ url }) => {
    openOutside(url);
    return { action: "deny" };
  });
  window.loadURL(`${ORIGIN}/`);
  return window;
}

function openOutside(url: string): void {
  if (/^(https?|mailto):/i.test(url)) void shell.openExternal(url);
}

// The file dialog, for the pages of the viewer only.
ipcMain.handle("okf:choose", async (event, kind: unknown) => {
  if (!event.senderFrame?.url.startsWith(`${ORIGIN}/`)) return null;
  const window = BrowserWindow.fromWebContents(event.sender);
  const options: Electron.OpenDialogOptions =
    kind === "zip"
      ? { properties: ["openFile"], filters: [{ name: "Zip", extensions: ["zip"] }] }
      : { properties: ["openDirectory"] };
  const result = window
    ? await dialog.showOpenDialog(window, options)
    : await dialog.showOpenDialog(options);
  return result.canceled ? null : (result.filePaths[0] ?? null);
});

app.on("window-all-closed", () => app.quit());

app.on("before-quit", () => {
  quitting = true;
  viewer?.kill();
});

app.whenReady().then(async () => {
  if (process.platform !== "darwin") Menu.setApplicationMenu(null);
  const socket = path.join(app.getPath("userData"), "viewer.sock");
  const jar = new CookieJar(path.join(app.getPath("userData"), "cookies.json"));
  protocol.handle(SCHEME, (request) => {
    if (new URL(request.url).host !== HOST) return new Response(null, { status: 404 });
    return forward(request, { socket, jar, headers: { [OWNER_HEADER]: ownerToken } }).catch(
      (error: unknown) =>
        new Response(`The viewer did not answer: ${String(error)}`, {
          status: 502,
          headers: { "content-type": "text/plain; charset=utf-8" },
        }),
    );
  });
  try {
    await startViewer(socket);
  } catch (error) {
    console.error("The viewer could not start:", error);
    dialog.showErrorBox("OKF Viewer", `The viewer could not start.\n\n${String(error)}`);
    app.quit();
    return;
  }
  openWindow();
});
