import { readBackupState } from "../apps/bundle-viewer/src/lib/backup";
import { LIBRARY_FILE } from "../apps/bundle-viewer/src/lib/config";
import { withReleases, releaseView } from "../apps/bundle-viewer/src/lib/release-store";
import { SEED_NOTE } from "../apps/bundle-viewer/src/lib/store";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { identify } from "@okfmono/okf-accounts/users";
import { changeComment, createComment, listComments } from "@okfmono/okf-comments/comments";
import { VISIBILITY_FILE } from "@okfmono/okf-next/bundle-visibility";
import { GUEST_ACCESS_FILE } from "@okfmono/okf-next/guest-access";
import { cleanUp, setAccounts, signInAs, tempDir } from "../test-support/helpers";

/**
 * The backup service of `docker/compose.vps.yml` (`docker/backup-loop.mjs`)
 * against a data directory as the bundle viewer leaves it: its archive
 * restores into a fresh directory with the accounts, the comments with
 * their replies, the library and every settings file; and while backups
 * fail, no archive is removed. `docker/backup.sh` lists the same parts and
 * archives the same settings.
 */

const SCRIPT = path.resolve(import.meta.dirname, "..", "docker", "backup-loop.mjs");
const SHELL_SCRIPT = path.resolve(import.meta.dirname, "..", "docker", "backup.sh");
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

/** Every settings file in the data directory, each with content of its own. */
const SETTINGS: Record<string, unknown> = {
  [LIBRARY_FILE]: { title: "Our knowledge", sources: [], folders: [] },
  [SEED_NOTE]: { kind: "library", path: "/app/examples/library.json" },
  [VISIBILITY_FILE]: { version: 2, bundles: { ["a".repeat(64)]: "admin" } },
  [GUEST_ACCESS_FILE]: { guests: ["readComments"] },
  "featured.json": { key: "b".repeat(64) },
  "visits.json": { days: { "2026-12-23": { homeGuests: 3 } } },
  "extensions.json": { off: ["skills"] },
  "display.json": { iconHeight: 32 },
  "vocabulary.json": { shared: "c".repeat(64), exempt: [] },
  "rules.json": { shared: "d".repeat(64), exempt: [] },
  "print.json": { paper: "a5", facing: "1" },
};

/** A data directory with the settings and one database. */
function dataWithSettings(): string {
  const data = tempDir("backup-settings");
  for (const [name, value] of Object.entries(SETTINGS)) {
    fs.writeFileSync(path.join(data, name), JSON.stringify(value));
  }
  withReleases(path.join(data, "plugin-releases/store.sqlite"), true, (db) =>
    db.exec("UPDATE settings SET revision=3"),
  );
  fs.writeFileSync(path.join(data, "index.sqlite"), "derived");
  return data;
}

/** Unpacks the only archive into an empty directory and compares every setting. */
function expectSettings(target: string): void {
  const [archive] = archives(target);
  const restored = tempDir("backup-settings-restored");
  execFileSync("tar", ["-xzf", path.join(target, archive), "-C", restored]);
  for (const [name, value] of Object.entries(SETTINGS)) {
    const file = path.join(restored, name);
    expect(fs.existsSync(file), name).toBe(true);
    expect(JSON.parse(fs.readFileSync(file, "utf8")), name).toEqual(value);
  }
  expect(
    withReleases(path.join(restored, "plugin-releases/store.sqlite"), false, releaseView)
      .revision,
  ).toBe(3);
  expect(fs.existsSync(path.join(restored, "index.sqlite"))).toBe(false);
}

describe("both backups", () => {
  it("list the same parts and databases", () => {
    const names = (text: string) =>
      text
        .split(/[\s,]+/)
        .map((n) => n.replaceAll('"', ""))
        .filter(Boolean);
    const service = fs.readFileSync(SCRIPT, "utf8");
    const shell = fs.readFileSync(SHELL_SCRIPT, "utf8");
    for (const list of ["PARTS", "DATABASES"]) {
      const inService = names(
        new RegExp(`^const ${list} = \\[([^\\]]*)\\]`, "m").exec(service)![1],
      );
      const inShell = names(new RegExp(`^${list}=\\(([^)]*)\\)`, "m").exec(shell)![1]);
      expect(inService.length, list).toBeGreaterThan(0);
      expect(inShell, list).toEqual(inService);
    }
  });

  it("restore every settings file from the service", () => {
    const target = tempDir("backup-settings-target");
    const data = dataWithSettings();
    const run = backUpOnce(data, target);
    expect(run.status, run.log).toBe(0);
    expectSettings(target);
    // The viewer shows the run from this note.
    const state = readBackupState(data)!;
    expect(state).toMatchObject({ ok: true, error: null, everyHours: 24 });
    expect(state.lastSuccess).toBe(state.at);
  });

  // The script is for a Linux server; `docker exec` is played by a stand-in
  // that runs the same Node.js program on the data directory itself.
  it.skipIf(process.platform === "win32")("restore every settings file from the script", () => {
    const data = dataWithSettings();
    const target = tempDir("backup-script-target");
    const bin = tempDir("backup-script-bin");
    // Called as: docker exec -w /app <container> node -e <program> /data <snapshot> <file>...
    fs.writeFileSync(
      path.join(bin, "docker"),
      '#!/usr/bin/env bash\nset -eu\nprogram="$7"\nshift 8\nexec node -e "$program" "$OKF_DATA_DIR" "$@"\n',
      { mode: 0o755 },
    );
    const call = (env: Record<string, string> = {}) =>
      spawnSync("bash", [SHELL_SCRIPT], {
        cwd: path.resolve(import.meta.dirname, ".."),
        env: {
          ...process.env,
          PATH: `${bin}${path.delimiter}${process.env.PATH}`,
          OKF_DATA_DIR: data,
          BACKUP_DIR: target,
          BACKUP_COPY_TO: "",
          ...env,
        },
        encoding: "utf8",
      });
    const run = call({ BACKUP_EVERY_HOURS: "12" });
    expect(run.status, `${run.stdout}${run.stderr}`).toBe(0);
    expectSettings(target);
    const state = readBackupState(data)!;
    expect(state).toMatchObject({ ok: true, error: null, everyHours: 12 });
    expect(state.lastSuccess).toBe(state.at);
    // A run that fails keeps the time of the last success and names the reason.
    expect(call({ BACKUP_DAYS: "many" }).status).toBe(1);
    expect(readBackupState(data)).toMatchObject({
      ok: false,
      error: "BACKUP_DAYS is not a number",
      lastSuccess: state.at,
    });
    // A command that fails on its own is noted too.
    fs.writeFileSync(path.join(bin, "tar"), "#!/usr/bin/env bash\nexit 2\n", { mode: 0o755 });
    expect(call().status).not.toBe(0);
    expect(readBackupState(data)).toMatchObject({
      ok: false,
      error: "the script stopped with an error, see its log",
      lastSuccess: state.at,
    });
  });
});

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
    const data = tempDir("backup-empty");
    const before = "2026-01-01T00:00:00.000Z";
    fs.writeFileSync(
      path.join(data, "backup-state.json"),
      JSON.stringify({
        at: before,
        ok: true,
        error: null,
        lastSuccess: before,
        everyHours: 24,
      }),
    );
    const run = backUpOnce(data, target);
    expect(run.status).toBe(1);
    expect(readBackupState(data)).toMatchObject({ ok: false, lastSuccess: before });
    expect(readBackupState(data)!.error).toMatch(/nothing to back up/);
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
