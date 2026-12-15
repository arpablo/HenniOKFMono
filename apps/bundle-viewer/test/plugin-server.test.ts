import { unzip } from "../../../test-support/plugins/unzip";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { createInterface } from "node:readline";
import path from "node:path";
import { afterAll, expect, it, vi } from "vitest";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import { parseDescriptor } from "@okfmono/okf-next/plugin-release";
import { sha256 } from "@okfmono/okf-plugins/export";
import { resetLibrary } from "../src/lib/library";
import { reviewPage } from "../src/lib/release-admin";
import { releaseFile, withReleases, changeRelease } from "../src/lib/release-store";

afterAll(() => {
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});
// Requires a production build. Use a disposable store and a loopback listener.
// Public URLs must still use the independently configured HTTPS origin.
it.runIf(process.env.OKF_TEST_PLUGIN_BUILD === "1")(
  "serves the public plugin routes through Next.js",
  async () => {
    const base = "https://docs.example.org";
    vi.stubEnv("OKF_DATA", tempDir("plugin-server"));
    vi.stubEnv("OKF_LIBRARY", path.resolve(__dirname, "../../../examples/library.json"));
    vi.stubEnv("OKF_PLUGIN_RELEASES", "1");
    vi.stubEnv("OKF_URL", base);
    const { market, reviews } = await reviewPage(base);
    const review = reviews.find((r) => r.ok);
    if (!market || !review) throw Error("No example plugin");
    const { id } = review;
    withReleases(releaseFile(), true, (db) =>
      changeRelease(db, "admin", base, 0, { kind: "approve", review, market }),
    );
    const socket = createServer();
    socket.listen(0, "127.0.0.1");
    await once(socket, "listening");
    const address = socket.address();
    socket.close();
    await once(socket, "close");
    if (!address || typeof address === "string") throw Error("No port");
    const origin = "http://127.0.0.1:" + address.port;
    const server = spawn(process.execPath, [".next/standalone/apps/bundle-viewer/server.js"], {
      cwd: path.resolve(__dirname, ".."),
      env: {
        ...process.env,
        NODE_ENV: "production",
        PORT: String(address.port),
        HOSTNAME: "127.0.0.1",
        OKF_SETUP_TOKEN: "plugin-test-only",
      },
      stdio: ["ignore", "pipe", "inherit"],
      timeout: 50000,
    });
    try {
      for await (const line of createInterface({ input: server.stdout })) {
        if (line.includes("Ready")) break;
      }
      expect(server.exitCode).toBeNull();
      const get = (url: string, etag = "") =>
        fetch(origin + url, { redirect: "manual", headers: { "if-none-match": etag } });
      const root = "/plugins/" + id;
      const doc = parseDescriptor(await (await get(root + "/install.json")).json(), base, id);
      for (const url of [root, root + "/install.md"]) {
        const res = await get(url);
        expect(res.status, url).toBe(200);
        expect(await res.text()).toContain(doc.artifacts.plugin.sha256);
      }
      for (const a of Object.values(doc.artifacts)) {
        const url = new URL(a.url).pathname;
        const res = await get(url);
        const bytes = Buffer.from(await res.arrayBuffer());
        expect(bytes.length).toBe(a.bytes);
        expect(sha256(bytes)).toBe(a.sha256);
        const files = await unzip(bytes);
        const prefix = a === doc.artifacts.plugin ? "" : "plugins/" + id + "/";
        for (const manifest of [
          "plugin.json",
          ".claude-plugin/plugin.json",
          ".codex-plugin/plugin.json",
        ]) {
          expect(JSON.parse(files[prefix + manifest])).toMatchObject({
            name: doc.id,
            version: doc.version,
          });
        }
        if (prefix) {
          const catalog = JSON.parse(files[".agents/plugins/marketplace.json"]);
          expect(catalog.name).toBe(doc.artifacts.codexMarketplace.name);
          expect(catalog.plugins).toMatchObject([{ name: id }]);
        }
        for (const skill of doc.skills)
          expect(files[prefix + "skills/" + skill + "/SKILL.md"]).toBeTruthy();
        expect((await get(url, '"' + a.sha256 + '"')).status).toBe(304);
      }
      const latest = await get(root + "/latest/plugin.zip");
      expect(latest.status).toBe(307);
      expect(latest.headers.get("location")).toBe(doc.artifacts.plugin.url);
      for (const file of ["marketplace.json", "marketplace.zip", "install.md", id + ".zip"]) {
        const res = await get("/plugins/" + file);
        expect(res.status, file).toBe(200);
        const internal = await get("/api/plugin-files/" + file);
        expect(sha256(Buffer.from(await res.arrayBuffer()))).toBe(
          sha256(Buffer.from(await internal.arrayBuffer())),
        );
      }
      for (const url of [
        "/plugins/marketplace/install.json",
        "/plugins/Bad_ID/install.md",
        root + "/latest/marketplace.zip",
        "/api/plugin-files/" + id,
      ]) {
        expect((await get(url)).status, url).toBe(404);
      }
      withReleases(releaseFile(), true, (db) =>
        changeRelease(db, "admin", base, 1, { kind: "withdraw", id }),
      );
      for (const url of [
        root,
        root + ".zip",
        root + "/install.json",
        root + "/install.md",
        root + "/latest/plugin.zip",
        "/api/plugin-files/" + id + ".zip",
        new URL(doc.artifacts.plugin.url).pathname,
        new URL(doc.artifacts.codexMarketplace.url).pathname,
      ]) {
        expect((await get(url, '"' + doc.artifacts.plugin.sha256 + '"')).status, url).toBe(404);
      }
    } finally {
      if (server.kill()) await once(server, "exit");
    }
  },
  60000,
);
