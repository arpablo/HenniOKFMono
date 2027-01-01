import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closeUsers } from "@okfmono/okf-accounts/users";
import { asVisitor } from "@okfmono/okf-next/bundle-visibility";
import { resetInstanceSetup } from "@okfmono/okf-next/instance";
import { search } from "@okfmono/okf-index/search";
import { ownFindings } from "@okfmono/okf-index/rule-pages";
import { cleanUp, tempDir, writeFiles } from "../../../test-support/helpers";
import { readConfig } from "../src/lib/config";
import { ensureInstance } from "../src/lib/instance";
import { resetLibrary } from "../src/lib/library";
import { type Loaded, asksFor, loadLibrary, onlyBundle } from "../src/lib/load";
import { desktopServes } from "../src/proxy";

/**
 * The desktop application with a second bundle for its rules: they count for the
 * open bundle beside its own, and the second bundle shows only where it is
 * asked for.
 */

const rule = (title: string, field: string) =>
  `---\ntype: OKF-Rule\ntitle: ${title}\nx-okf-rule:\n  for: { type: Recipe }\n  severity: warning\n  require:\n    - field: ${field}\n---\n\nText.\n`;

let root: string;

beforeEach(async () => {
  root = tempDir("desktop-rules");
  writeFiles(root, {
    "kitchen/index.md": '---\nokf_version: "0.3"\ntitle: Kitchen\n---\n\nText.\n',
    "kitchen/soup.md": "---\ntype: Recipe\ntitle: Soup\n---\n\nText.\n",
    "kitchen/own.md": rule("Needs servings", "servings"),
    "house/index.md": '---\nokf_version: "0.3"\ntitle: House rules\n---\n\nText.\n',
    "house/shared.md": rule("Needs a duration", "duration"),
  });
  vi.stubEnv("OKF_MODE", "desktop");
  vi.stubEnv("OKF_BUNDLE", path.join(root, "kitchen"));
  vi.stubEnv("OKF_RULES", path.join(root, "house"));
  vi.stubEnv("OKF_DATA", path.join(root, "data"));
  await ensureInstance();
});

afterEach(() => {
  resetLibrary();
  // Windows removes no file that is open.
  closeUsers();
  resetInstanceSetup();
  vi.unstubAllEnvs();
  cleanUp();
});

const slugs = (loaded: Loaded) =>
  loaded.state === "ready" ? loaded.library.bundles.map((b) => b.slug).sort() : null;

/** Runs work as a request of the one person for an address. */
const at = <T>(address: string, work: (loaded: Loaded) => T) =>
  asVisitor(null, async () => work(await loadLibrary("en", address)));

describe("a bundle with rules in the desktop application", () => {
  it("counts for the open bundle beside its own rules, and stays out of its lists", async () => {
    await at("/", (loaded) => {
      expect(slugs(loaded)).toEqual(["kitchen"]);
      expect(onlyBundle(loaded)).toBe("kitchen");
      expect(ownFindings("kitchen").map((f) => [f.code, f.own?.title])).toEqual([
        ["own:house/shared", "Needs a duration"],
        ["own:kitchen/own", "Needs servings"],
      ]);
      expect(search("rules", { bundle: null }, 10, 0)?.total).toBe(0);
    });
  });

  it("shows where a finding leads to its rule, and on the page of the rules", async () => {
    for (const address of ["/bundles/house/read/shared", "/settings/rules"]) {
      await at(address, (loaded) => expect(slugs(loaded)).toEqual(["house", "kitchen"]));
    }
    expect(asksFor("/graph?bundle=house", "house")).toBe(true);
    expect(asksFor("/media/house/a.png", "house")).toBe(true);
    expect(asksFor("/bundles/kitchen?from=house", "house")).toBe(false);
    expect(desktopServes("/settings/rules")).toBe(true);
    expect(desktopServes("/settings/print")).toBe(true);
    expect(desktopServes("/settings/vocabulary")).toBe(false);
  });

  it("leaves a bundle with its own rules alone without one", async () => {
    vi.stubEnv("OKF_RULES", "");
    await at("/settings/rules", (loaded) => {
      expect(slugs(loaded)).toEqual(["kitchen"]);
      expect(ownFindings("kitchen").map((f) => f.code)).toEqual(["own:kitchen/own"]);
    });
  });

  it("shows the open bundle when the one with the rules is gone", async () => {
    fs.rmSync(path.join(root, "house"), { recursive: true });
    await at("/", (loaded) => {
      expect(onlyBundle(loaded)).toBe("kitchen");
      expect(ownFindings("kitchen").map((f) => f.code)).toEqual(["own:kitchen/own"]);
    });
  });

  it("takes the open bundle as its own rules, once", async () => {
    vi.stubEnv("OKF_RULES", path.join(root, "kitchen"));
    await at("/settings/rules", (loaded) => {
      expect(slugs(loaded)).toEqual(["kitchen"]);
      expect(ownFindings("kitchen")).toHaveLength(1);
    });
  });

  it("is an affair of the desktop application alone", () => {
    expect(readConfig().rules).toBe(path.join(root, "house"));
    vi.stubEnv("OKF_MODE", "");
    expect(readConfig().rules).toBeNull();
  });
});
