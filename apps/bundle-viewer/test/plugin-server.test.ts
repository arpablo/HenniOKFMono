import { loadPlugins } from "../src/lib/plugins";
import { switchExtension } from "../src/lib/extensions";
import { readConfig } from "../src/lib/config";
import { measureDelivery } from "../../../test-support/plugins/measure";
import { cpSync, statSync, writeSync, readFileSync, writeFileSync } from "node:fs";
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
import {
  releaseFile,
  withReleases,
  changeRelease,
  importReleases,
} from "../src/lib/release-store";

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
    const hybrid =
      process.env.OKF_TEST_PLUGIN_BROWSER === "1" && process.env.OKF_MEASURE_PLUGINS !== "1";
    if (hybrid) {
      const copy = path.join(tempDir("hybrid-browser"), "okf-review-skills");
      cpSync(path.resolve(__dirname, "../../../examples/okf-review-skills"), copy, {
        recursive: true,
      });
      const skill = path.join(copy, "skills/check-okf-bundle.md");
      writeFileSync(
        skill,
        readFileSync(skill, "utf8").replace(
          "type: OKF-Skill",
          "type: OKF-Skill\nx-okf-mcp: required",
        ),
      );
      vi.stubEnv("OKF_BUNDLE", copy);
    }
    vi.stubEnv("OKF_PLUGIN_RELEASES", "1");
    vi.stubEnv("OKF_URL", base);
    const start = performance.now();
    await loadPlugins();
    const indexed = performance.now();
    const { market, reviews, migration } = await reviewPage(base);
    const coldMs = performance.now() - indexed;
    const review = reviews.find((r) => r.ok);
    if (!market || !review || !migration?.token) throw Error("No example plugin");
    const { id } = review;
    const started = performance.now();
    withReleases(releaseFile(), true, (db) =>
      importReleases(db, "admin", base, market, migration.approved),
    );
    const commitMs = performance.now() - started;
    const storeBytes = statSync(releaseFile()).size;
    const benchmark = process.env.OKF_MEASURE_PLUGINS === "1";
    const socket = createServer();
    socket.listen(0, "127.0.0.1");
    await once(socket, "listening");
    const address = socket.address();
    socket.close();
    await once(socket, "close");
    if (!address || typeof address === "string") throw Error("No port");
    const origin = "http://127.0.0.1:" + address.port;
    if (process.env.OKF_TEST_PLUGIN_BROWSER === "1") {
      // Supply browser assets just as the Docker image does.
      const build = path.resolve(__dirname, "../.next");
      cpSync(
        path.join(build, "static"),
        path.join(build, "standalone/apps/bundle-viewer/.next/static"),
        { recursive: true },
      );
    }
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
      timeout: benchmark ? 160000 : 80000,
    });
    try {
      for await (const line of createInterface({ input: server.stdout })) {
        if (line.includes("Ready")) break;
      }
      expect(server.exitCode).toBeNull();
      const get = (url: string, etag = "") =>
        fetch(origin + url, { redirect: "manual", headers: { "if-none-match": etag } });
      const root = "/plugins/" + id;
      if (process.env.OKF_TEST_PLUGIN_BROWSER === "1")
        await checkLanding(origin + root, base + root, hybrid);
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
      const filtered = await get("/plugins?bundle=okf-review-skills");
      expect(await filtered.text()).toContain("Entire marketplace");
      for (const file of [
        "marketplace.json",
        "marketplace.zip",
        "install.md",
        ...migration.approved.map((r) => r.id + ".zip"),
      ]) {
        const res = await get("/plugins/" + file);
        expect(res.status, file).toBe(200);
        const tag = res.headers.get("etag");
        const conditional = await get("/plugins/" + file, tag ?? '"irrelevant"');
        expect(conditional.status, file).toBe(file.endsWith(".zip") ? 304 : 200);
        await conditional.arrayBuffer();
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
      if (benchmark) {
        const rows = await measureDelivery(origin, server.pid!, releaseFile(), id);
        writeSync(
          1,
          JSON.stringify({
            indexMs: indexed - start,
            coldMs,
            commitMs,
            storeBytes,
            inventory: migration.inventory,
            rows,
          }) + "\n",
        );
      }
      withReleases(releaseFile(), true, (db) =>
        changeRelease(db, "admin", base, migration.approved.length, { kind: "withdraw", id }),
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
      switchExtension(readConfig(), "skills", false);
      expect((await get("/plugins/marketplace.zip")).status).toBe(404);
      const reading = await get("/bundles/okf-review-skills");
      expect(reading.status).toBe(200);
      expect(await reading.text()).toContain("OKF");
    } finally {
      if (server.kill()) await once(server, "exit");
    }
  },
  process.env.OKF_MEASURE_PLUGINS === "1" ? 180000 : 100000,
);

async function checkLanding(url: string, canonical: string, hybrid: boolean) {
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  try {
    for (const locale of ["en", "de"]) {
      const narrow = locale === "de";
      const page = await browser.newPage({
        locale,
        viewport: { width: narrow ? 320 : 1280, height: 850 },
        permissions: ["clipboard-read", "clipboard-write"],
      });
      if (narrow)
        await page.addInitScript(() =>
          Object.defineProperty(navigator, "clipboard", { value: undefined }),
        );
      await page.goto(url, { waitUntil: "networkidle" });
      const article = page.locator("article").filter({ has: page.getByRole("tablist") });
      if (hybrid) {
        expect(await article.innerText()).toContain(
          narrow ? "MCP erforderlich" : "MCP required",
        );
        expect(await article.innerText()).toContain(new URL(canonical).origin + "/mcp");
        expect(await article.innerText()).toContain(
          narrow ? "Die Installation gewährt keinen Zugriff" : "Installation grants no access",
        );
      }
      const copy = article.getByRole("button", {
        name: narrow ? "Link kopieren" : "Copy link",
      });
      await copy.press("Enter");
      const status = article.locator('header [role="status"]');
      await status.getByText(narrow ? /von Hand/ : /Link copied/).waitFor({ timeout: 3000 });
      if (narrow) {
        expect(
          await page
            .locator("#plugin-address")
            .evaluate((el: HTMLInputElement) =>
              el.value.slice(el.selectionStart!, el.selectionEnd!),
            ),
        ).toBe(canonical);
      } else {
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(canonical);
      }
      const first = article.getByRole("tab", { name: "Claude Code" });
      const panel = article.getByRole("tabpanel");
      expect(await panel.innerText()).toContain('claude plugin marketplace add "$PWD"');
      await first.press("ArrowRight");
      expect(await panel.innerText()).toContain('codex plugin marketplace add "$PWD"');
      await page.keyboard.press("End");
      expect(await panel.getByRole("status").innerText()).toContain(
        narrow ? "manuell" : "manually",
      );
      await page.keyboard.press("Home");
      expect(await first.getAttribute("aria-selected")).toBe("true");
      await article
        .getByText(narrow ? /Dateien im Plugin-ZIP/ : /Files in the plugin ZIP/)
        .press("Enter");
      await article.locator("summary").filter({ hasText: "SKILL.md" }).first().press("Enter");
      expect(await article.locator("details[open] pre:visible").first().innerText()).toContain(
        "name:",
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBe(true);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
