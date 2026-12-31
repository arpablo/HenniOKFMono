/**
 * The host of the bundle viewer inside the desktop application. It runs in a
 * utility process of Electron, loads the standalone output of
 * `apps/bundle-viewer` and serves it on a Unix domain socket, on Windows on
 * a named pipe, not on a network port: only the main process, and programs
 * of the same user that may open it, reach it.
 *
 * The main process starts it with:
 *
 * - `OKF_APP_DIR`: the directory of the standalone output that holds
 *   `server.js` and `.next/`;
 * - `OKF_SOCKET`: the path of the socket file, or the name of the pipe;
 * - the environment of the viewer (`OKF_DATA`, `OKF_MODE`, ...).
 *
 * When the server listens it posts `{ ready: true }` to the main process.
 */

import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

type Handlers = {
  requestHandler: http.RequestListener;
  upgradeHandler: (...args: unknown[]) => void;
};

/** The port Electron hands to a utility process; absent when run under plain Node. */
const parent = (
  process as unknown as {
    parentPort?: { postMessage: (message: unknown) => void };
  }
).parentPort;

function tell(message: unknown): void {
  if (parent) parent.postMessage(message);
  else console.log(JSON.stringify(message));
}

async function main(): Promise<void> {
  const appDir = required("OKF_APP_DIR");
  const socket = required("OKF_SOCKET");
  process.chdir(appDir);
  (process.env as Record<string, string>).NODE_ENV = "production";
  process.env.NEXT_TELEMETRY_DISABLED = "1";

  // The configuration `next build` wrote for the standalone server.
  const files = JSON.parse(
    fs.readFileSync(path.join(appDir, ".next", "required-server-files.json"), "utf8"),
  ) as { config: unknown };
  process.env.__NEXT_PRIVATE_STANDALONE_CONFIG = JSON.stringify(files.config);

  const load = createRequire(path.join(appDir, "server.js"));
  load("next");
  const { getRequestHandlers } = load("next/dist/server/lib/start-server") as {
    getRequestHandlers: (options: Record<string, unknown>) => Promise<Handlers>;
  };

  const server = http.createServer();
  const { requestHandler, upgradeHandler } = await getRequestHandlers({
    dir: appDir,
    // Never listened on: Next.js builds the absolute address of a request
    // from it, `http://app/...`, which the bridge turns back to the scheme.
    port: 80,
    hostname: "app",
    isDev: false,
    server,
    minimalMode: false,
    quiet: true,
  });
  server.on("request", requestHandler);
  server.on("upgrade", upgradeHandler);

  const pipe = process.platform === "win32";
  if (!pipe) fs.rmSync(socket, { force: true });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(socket, () => resolve());
  });
  if (!pipe) fs.chmodSync(socket, 0o600);
  tell({ ready: true });

  const stop = () => server.close(() => process.exit(0));
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set.`);
  return value;
}

main().catch((error: unknown) => {
  console.error("The viewer could not start:", error);
  tell({ error: error instanceof Error ? error.message : String(error) });
  process.exit(1);
});
