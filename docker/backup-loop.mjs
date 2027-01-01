// The backup of the data directory as a service of its own beside the
// viewer, for a VPS without a terminal such as one run by the Docker
// Manager of Hostinger (docker/compose.vps.yml, service "backup"). It does
// what docker/backup.sh does through cron: an archive of everything that
// is not derived, the database of the accounts copied with the backup
// function of SQLite and checked, archives older than BACKUP_DAYS removed.
// It runs once at its start and then every BACKUP_EVERY_HOURS hours; with
// the argument --once it runs once and exits with 1 if the backup failed.
//
// Old archives are removed only after a backup that succeeded and was
// checked: while backups fail, every older archive stays, so that a longer
// fault never leaves the directory without a usable one.
//
// After every run it notes in backup-state.json of the data directory when
// it ran and whether it succeeded, so that the admin sees a failed or a
// missing backup in the viewer. The note is not part of the archive.
//
// Settings through the environment, each with a default:
//
//   OKF_DATA             the data directory               /data
//   BACKUP_DIR           where the archives go            /backup
//   BACKUP_DAYS          archives are kept this many days 14
//   BACKUP_EVERY_HOURS   the time between two backups     24

/* global console, process, setInterval */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const ROOT = process.env.OKF_DATA || "/data";
const TARGET = process.env.BACKUP_DIR || "/backup";
const DAYS = Number(process.env.BACKUP_DAYS || 14);
const HOURS = Number(process.env.BACKUP_EVERY_HOURS || 24);

// What is not derived in the data directory, and the databases in it.
// Whatever is missing is skipped. docker/backup.sh has the same lists;
// tests/backup.test.ts compares them.
const PARTS = [
  "library.json",
  "library-seed.json",
  "visibility.json",
  "access.json",
  "featured.json",
  "visits.json",
  "extensions.json",
  "display.json",
  "vocabulary.json",
  "rules.json",
  "print.json",
  "users",
  "styles",
  "folder-images",
  "plugin-releases",
];
const DATABASES = ["users/users.sqlite", "plugin-releases/store.sqlite"];
const NAME = /^okf-bundle-viewer-.*\.tar\.gz$/;

const report = (text) => console.log(`${new Date().toISOString()} backup: ${text}`);

/**
 * Notes the result of a run for the viewer (`src/lib/backup.ts` of the bundle
 * viewer reads it; docker/backup.sh writes the same). A note that cannot be
 * written never makes a backup fail.
 */
function note(error) {
  const file = path.join(ROOT, "backup-state.json");
  try {
    const at = new Date().toISOString();
    let lastSuccess = at;
    if (error !== null) {
      lastSuccess = null;
      try {
        lastSuccess = JSON.parse(fs.readFileSync(file, "utf8")).lastSuccess ?? null;
      } catch {
        // no note yet, or one that cannot be read
      }
    }
    fs.writeFileSync(
      `${file}.new`,
      `${JSON.stringify({ at, ok: error === null, error, lastSuccess, everyHours: HOURS })}\n`,
    );
    fs.renameSync(`${file}.new`, file);
  } catch (cause) {
    report(`the result could not be noted: ${cause instanceof Error ? cause.message : cause}`);
  }
}

/** Makes one archive; true when it is complete and checked. */
async function backUp() {
  const stamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "")
    .replace(/\d{3}Z$/, "Z");
  const work = path.join(TARGET, `.work-${stamp}`);
  const tar = path.join(TARGET, `okf-bundle-viewer-${stamp}.tar`);
  try {
    fs.mkdirSync(work, { recursive: true });
    for (const file of DATABASES) {
      const source = path.join(ROOT, file);
      if (!fs.existsSync(source)) continue;
      const copy = path.join(work, file);
      fs.mkdirSync(path.dirname(copy), { recursive: true });
      const db = new Database(source, { readonly: true, fileMustExist: true });
      try {
        await db.backup(copy);
      } finally {
        db.close();
      }
      const check = new Database(copy, { readonly: true });
      const result = check.pragma("integrity_check", { simple: true });
      check.close();
      if (result !== "ok") throw new Error(`${file}: ${result}`);
    }
    const present = PARTS.filter((p) => fs.existsSync(path.join(ROOT, p)));
    if (present.length === 0) throw new Error(`nothing to back up under ${ROOT}`);
    const sqlite = ["*.sqlite", "*.sqlite-wal", "*.sqlite-shm", "*.sqlite-journal"];
    execFileSync("tar", [
      "-cf",
      tar,
      "-C",
      ROOT,
      ...sqlite.map((p) => `--exclude=${p}`),
      ...present,
    ]);
    const copies = DATABASES.filter((f) => fs.existsSync(path.join(work, f)));
    if (copies.length) execFileSync("tar", ["-rf", tar, "-C", work, ...copies]);
    execFileSync("gzip", ["-9", tar]);
    execFileSync("tar", ["-tzf", `${tar}.gz`], { stdio: "ignore" });
    const size = fs.statSync(`${tar}.gz`).size;
    report(
      `done: ${path.basename(tar)}.gz (${Math.round(size / 1024)} KiB, ${present.join(" ")})`,
    );
  } catch (error) {
    fs.rmSync(tar, { force: true });
    fs.rmSync(`${tar}.gz`, { force: true });
    const reason = error instanceof Error ? error.message : String(error);
    report(`ERROR: ${reason}`);
    note(reason);
    report("old archives are kept while backups fail");
    return false;
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
  note(null);
  const limit = Date.now() - DAYS * 24 * 3600 * 1000;
  for (const name of fs.readdirSync(TARGET)) {
    const file = path.join(TARGET, name);
    if (NAME.test(name) && fs.statSync(file).mtimeMs < limit) {
      fs.rmSync(file);
      report(`removed: ${name}`);
    }
  }
  return true;
}

if (!Number.isFinite(DAYS) || DAYS < 1 || !Number.isFinite(HOURS) || HOURS < 1) {
  report("ERROR: BACKUP_DAYS and BACKUP_EVERY_HOURS must be numbers of at least 1");
  process.exit(1);
}
if (process.argv.includes("--once")) {
  process.exit((await backUp()) ? 0 : 1);
}
report(`every ${HOURS} hours to ${TARGET}, kept ${DAYS} days`);
await backUp();
setInterval(backUp, HOURS * 3600 * 1000);
