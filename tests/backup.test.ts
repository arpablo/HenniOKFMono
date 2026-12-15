import { withReleases, releaseView } from "../apps/bundle-viewer/src/lib/release-store";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { identify } from "@okfmono/okf-accounts/users";
import { changeComment, createComment, listComments } from "@okfmono/okf-comments/comments";
import { cleanUp, setAccounts, signInAs, tempDir } from "../test-support/helpers";

/**
 * The backup service of `docker/compose.vps.yml` (`docker/backup-loop.mjs`)
 * against a data directory as the bundle viewer leaves it: its archive
 * restores into a fresh directory with the accounts, the comments with
 * their replies and the library; and while backups fail, no archive is
 * removed.
 */

const SCRIPT = path.resolve(import.meta.dirname, "..", "docker", "backup-loop.mjs");
const DAY = 24 * 3600 * 1000;

let forget: () => void = () => {};
afterEach(() => {
  forget();
  forget = () => {};
  cleanUp();
});

/** Runs the service once; its exit status and its log. */
function backUpOnce(data: string, target: string, days = 14) {
  const run = spawnSync(process.execPath, [SCRIPT, "--once"], {
    env: { ...process.env, OKF_DATA: data, BACKUP_DIR: target, BACKUP_DAYS: String(days) },
    encoding: "utf8",
  });
  return { status: run.status, log: `${run.stdout}${run.stderr}` };
}

const archives = (target: string) =>
  fs.readdirSync(target).filter((n) => /^okf-bundle-viewer-.*\.tar\.gz$/.test(n));

/** An archive as old as the given number of days. */
function oldArchive(target: string, name: string, days: number): string {
  const file = path.join(target, name);
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(file, "an older archive");
  const then = new Date(Date.now() - days * DAY);
  fs.utimesSync(file, then, then);
  return file;
}

describe("the backup service", () => {
  it("makes an archive that restores the accounts, the comments and the library", async () => {
    const data = tempDir("backup-data");
    fs.writeFileSync(path.join(data, "extensions.json"), JSON.stringify({ off: ["skills"] }));
    withReleases(path.join(data, "plugin-releases/store.sqlite"), true, (db) =>
      db.exec("UPDATE settings SET revision=3"),
    );
    const library = {
      title: "Our knowledge",
      sources: [
        { id: "shelf", kind: "directory", directory: "/srv/bundles", layout: "collection" },
      ],
      folders: [{ id: "machines", name: "Machines", bundles: ["shop"] }],
    };
    fs.writeFileSync(path.join(data, "library.json"), JSON.stringify(library));
    fs.writeFileSync(path.join(data, "index.sqlite"), "derived");
    forget = await setAccounts(path.join(data, "users"));
    const ada = (await identify(new Headers(await signInAs("user", "ada"))))!;
    const admin = (await identify(new Headers(await signInAs("admin", "root"))))!;
    const page = { bundle: "shop", route: "metrics/revenue" };
    const comment = await createComment(ada, { ...page, text: "Too high?" }, () => "Revenue");
    await changeComment(admin, comment.id, { text: "Checked." });
    // The database stays open, as in the running viewer.

    const target = tempDir("backup-target");
    const run = backUpOnce(data, target);
    expect(run.status, run.log).toBe(0);
    const [archive] = archives(target);
    expect(archive).toBeDefined();
    const listed = execFileSync("tar", ["-tzf", path.join(target, archive)], {
      encoding: "utf8",
    });
    expect(listed).toContain("users/users.sqlite");
    expect(listed).toContain("extensions.json");
    expect(listed).toContain("plugin-releases/store.sqlite");
    expect(listed).not.toContain("index.sqlite");

    forget();
    const restored = tempDir("backup-restored");
    execFileSync("tar", ["-xzf", path.join(target, archive), "-C", restored]);
    expect(JSON.parse(fs.readFileSync(path.join(restored, "library.json"), "utf8"))).toEqual(
      library,
    );
    expect(
      withReleases(path.join(restored, "plugin-releases/store.sqlite"), false, releaseView)
        .revision,
    ).toBe(3);
    forget = await setAccounts(path.join(restored, "users"));
    // The password of the account still signs in.
    const again = (await identify(new Headers(await signInAs("user", "ada"))))!;
    expect(again.id).toBe(ada.id);
    const root = (await identify(new Headers(await signInAs("admin", "root"))))!;
    const [back] = await listComments(root);
    expect(back).toMatchObject({ ...page, text: "Too high?", account: ada.id });
    expect(back.history.map((h) => h.text)).toEqual(["Checked."]);
  });

  it("keeps every older archive while backups fail", () => {
    const target = tempDir("backup-failing");
    const old = oldArchive(target, "okf-bundle-viewer-2026-01-01T000000Z.tar.gz", 30);
    const run = backUpOnce(tempDir("backup-empty"), target);
    expect(run.status).toBe(1);
    expect(run.log).toMatch(/ERROR: nothing to back up/);
    expect(run.log).toMatch(/old archives are kept/);
    expect(fs.existsSync(old)).toBe(true);
    expect(fs.readdirSync(target)).toEqual([path.basename(old)]);
  });

  it("removes archives older than the days after a backup that succeeded", () => {
    const data = tempDir("backup-library");
    fs.writeFileSync(path.join(data, "library.json"), '{"sources": []}');
    const target = tempDir("backup-rotating");
    const old = oldArchive(target, "okf-bundle-viewer-2026-01-01T000000Z.tar.gz", 30);
    const recent = oldArchive(target, "okf-bundle-viewer-2026-01-02T000000Z.tar.gz", 2);
    const run = backUpOnce(data, target, 14);
    expect(run.status, run.log).toBe(0);
    expect(fs.existsSync(old)).toBe(false);
    expect(fs.existsSync(recent)).toBe(true);
    expect(archives(target)).toHaveLength(2);
  });
});
