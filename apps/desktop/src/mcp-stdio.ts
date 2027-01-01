/**
 * The MCP server of the OKF Viewer over stdio. An agent starts it as a
 * command, with the binary of the application as plain Node:
 *
 *   ELECTRON_RUN_AS_NODE=1 "<OKF Viewer>" "<resources>/server/mcp-stdio.cjs"
 *
 * It reads the data directory the application keeps (`OKF_DATA`, else the
 * one of the application) and serves one client, which reads the bundle
 * opened last, without a key. It never reads the bundle or builds the
 * index: that is the work of the application, and a new index is taken as
 * soon as the application has put it in place. Standard output carries MCP
 * alone, so every log goes to standard error.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { setUpUsers } from "@okfmono/okf-accounts/users";
import { configureIndex } from "@okfmono/okf-index/config";
import { configureRules } from "@okfmono/okf-index/rule-pages";
import { configureInstance } from "@okfmono/okf-next/instance";
import { serveMcpOverStdio } from "@okfmono/okf-next/mcp-stdio";
import { bundleRootOf } from "@okfmono/okf-sources/load";
import { parseLibraryFile } from "../../bundle-viewer/src/lib/library-file";
import app from "../package.json" with { type: "json" };
import { DESKTOP_RULES } from "../../bundle-viewer/src/lib/desktop-rules";

const NAME = "OKF Viewer";

// Standard output belongs to MCP.
console.log = console.info = console.debug = console.warn = console.error;

/** The data directory of the application, as Electron names its directory on each system. */
function dataDirectory(): string {
  const own = process.env.OKF_DATA?.trim();
  if (own) return path.resolve(own);
  const home = os.homedir();
  const base =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support")
      : process.platform === "win32"
        ? (process.env.APPDATA ?? path.join(home, "AppData", "Roaming"))
        : (process.env.XDG_CONFIG_HOME ?? path.join(home, ".config"));
  return path.join(base, NAME, "data");
}

/** Points the index at its file and at the bundles of the library in the data directory. */
function configureLibrary(data: string): void {
  const file = path.join(data, "library.json");
  let sources: ReturnType<typeof parseLibraryFile>["sources"] = [];
  try {
    sources = parseLibraryFile(fs.readFileSync(file, "utf8")).sources;
  } catch {
    // No library yet: the tools say that there is no index.
  }
  configureIndex({
    indexFile: () => path.join(data, "index.sqlite"),
    bundleRoot: bundleRootOf(sources, { storage: path.join(data, "storage"), base: data }),
  });
  // The library holds a bundle with rules only when the person chose one.
  configureRules(() => DESKTOP_RULES);
}

async function main(): Promise<void> {
  const data = dataDirectory();
  const env = { ...process.env, OKF_MODE: "desktop" };
  configureInstance({ dataDirectory: data, appName: NAME, fallbackUrl: "http://app", env });
  await setUpUsers();
  configureLibrary(data);
  await serveMcpOverStdio({
    name: "okf-viewer",
    version: app.version,
    instructions: fs.existsSync(path.join(data, "index.sqlite"))
      ? undefined
      : "The OKF Viewer has not built its index yet: open the application once.",
  });
}

main().catch((error: unknown) => {
  console.error("The MCP server could not start:", error);
  process.exit(1);
});
