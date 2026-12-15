import { afterEach, expect, it, vi } from "vitest";
import type { SignedIn } from "@okfmono/okf-accounts/roles";
import { listBundles } from "@okfmono/okf-index/read";
import { configureScope } from "@okfmono/okf-index/scope";
import {
  asLibrary,
  asVisitor,
  configureVisibility,
  installAudience,
  setVisibility,
  visibilityKey,
} from "@okfmono/okf-next/bundle-visibility";
import { cleanUp, makeBundle, tempDir } from "../../../test-support/helpers";
import { resetLibrary } from "../src/lib/library";
import { pluginDocument, publishedDownload, publishedList } from "../src/lib/published-plugins";
import { reviewPage } from "../src/lib/release-admin";
import { releaseFile, withReleases } from "../src/lib/release-store";
import { approveAll } from "./plugin-approve";

/** An approved plugin follows the bundle it was made from: hidden with it. */

const base = "https://docs.example.org";
afterEach(() => {
  configureScope(null);
  configureVisibility(null);
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});

const user: SignedIn = { id: "u", name: "U", username: "u", role: "user", via: "session" };

it("leaves a plugin of a hidden bundle out of the list, the marketplace and the files", async () => {
  const root = makeBundle(
    {
      "index.md": '---\nokf_version: "0.3"\ntitle: Docs\ndescription: Schedule.\n---\n# Docs',
      "check.md":
        "---\ntype: OKF-Skill\ntitle: Check\ndescription: Check the schedule.\n---\nRead it.",
    },
    "docs",
  );
  const data = tempDir("plugin-visibility");
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", root);
  vi.stubEnv("OKF_DATA", data);
  vi.stubEnv("OKF_URL", base);
  const { reviews, market } = await reviewPage(base);
  if (!market) throw Error("No suitable release");
  const approved = withReleases(releaseFile(), true, (db) =>
    approveAll(db, "test", base, market, reviews),
  );
  expect(approved.map((a) => a.id)).toEqual(["docs"]);

  configureVisibility(data);
  installAudience();
  const directory = asLibrary(() => listBundles())[0].directory;
  setVisibility(new Map([[visibilityKey(directory), "signed-in"]]));

  const as = async (who: SignedIn | null) =>
    asVisitor(who, async () => ({
      list: (publishedList()?.plugins ?? []).map((p) => p.name),
      market: await publishedDownload(new Request(base), { file: "marketplace.json" }).text(),
      zip: publishedDownload(new Request(base), { file: "docs.zip" }).status,
      archive: publishedDownload(new Request(base), { file: "marketplace.zip" }).status,
      descriptor: pluginDocument("docs", "json").status,
    }));

  const guest = await as(null);
  expect(guest.list).toEqual([]);
  expect(guest.market).not.toContain('"docs"');
  expect(guest.zip).toBe(404);
  expect(guest.archive).toBe(404);
  expect(guest.descriptor).toBe(404);

  const signedIn = await as(user);
  expect(signedIn.list).toEqual(["docs"]);
  expect(signedIn.market).toContain('"docs"');
  expect(signedIn.zip).toBe(200);
  expect(signedIn.archive).toBe(200);
  expect(signedIn.descriptor).toBe(200);
});
