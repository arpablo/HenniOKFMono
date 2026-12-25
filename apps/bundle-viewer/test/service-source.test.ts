import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { listBundles } from "@okfmono/okf-index/read";
import {
  asVisitor,
  configureVisibility,
  installAudience,
  setVisibility,
  visibilityKey,
} from "@okfmono/okf-next/bundle-visibility";
import { RETAIN_MS, currentLibrary, readChange, resetLibrary } from "../src/lib/library";
import { cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";
import { type ServiceHost, startServiceHost } from "../../../test-support/service-host";

/**
 * A web service in the library: its new bundles wait for the admin, and
 * only the state of a changed bundle is replaced.
 */

const environment = { ...process.env };
let host: ServiceHost;
let data: string;
let now: number;

const later = (ms: number) => vi.spyOn(Date, "now").mockReturnValue((now += ms));
const guestSees = () => asVisitor(null, () => listBundles().map((b) => b.slug));
const states = () =>
  fs.readdirSync(path.join(data, "storage", "notes")).filter((n) => n.startsWith("state-"));

beforeEach(async () => {
  host = await startServiceHost();
  host.bundles = {
    lamp: { files: { "index.md": "# Lamp\n" } },
    desk: { files: { "index.md": "# Desk\n" } },
  };
  const dir = tempDir("service-library");
  data = path.join(dir, "data");
  writeFiles(dir, {
    "library.json": JSON.stringify({
      sources: [{ id: "notes", kind: "service", url: host.url }],
    }),
  });
  process.env.OKF_LIBRARY = path.join(dir, "library.json");
  process.env.OKF_DATA = data;
  process.env.OKF_REFRESH_SECONDS = "5";
  configureVisibility(data);
  installAudience();
  now = Date.now();
});

afterEach(async () => {
  await host.close();
  resetLibrary();
  configureVisibility(null);
  vi.restoreAllMocks();
  process.env = { ...environment };
  cleanUp();
});

it("shows a new bundle to a guest only after its release", async () => {
  expect((await currentLibrary()).bundles.map((b) => b.slug)).toEqual(["desk", "lamp"]);
  expect(guestSees()).toEqual([]);
  setVisibility(new Map([[visibilityKey("notes/lamp"), "everyone"]]));
  expect(guestSees()).toEqual(["lamp"]);
  // A change keeps the release; a bundle that comes later waits for its own.
  host.bundles.lamp.files["index.md"] = "# Bright lamp\n";
  host.bundles.shelf = { files: { "index.md": "# Shelf\n" } };
  await readChange();
  expect((await currentLibrary()).bundles).toHaveLength(3);
  expect(guestSees()).toEqual(["lamp"]);
});

it("replaces only the state of the changed bundle, and keeps the last one a while", async () => {
  await currentLibrary();
  const before = states();
  expect(before).toHaveLength(2);
  host.bundles.lamp.files["index.md"] = "# Bright lamp\n";
  await readChange();
  expect((await currentLibrary()).bundles.map((b) => b.title)).toContain("Bright lamp");
  expect(states()).toHaveLength(3);
  later(RETAIN_MS + 60_000);
  await readChange();
  expect(states()).toHaveLength(2);
  expect(states().filter((s) => before.includes(s))).toHaveLength(1);
});
