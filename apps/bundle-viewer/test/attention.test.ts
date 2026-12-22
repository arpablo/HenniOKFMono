import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Finding } from "@okfmono/okf/findings";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import { attentionOf } from "../src/lib/attention";
import {
  BACKUP_STATE_FILE,
  type BackupState,
  backupProblem,
  readBackupState,
} from "../src/lib/backup";
import type { LibraryState } from "../src/lib/library";

/**
 * What the overview of the settings reports: a failed reading, errors of the
 * library file, failed sources, pages due for review and the backup.
 */

const due = vi.hoisted(() => ({ findings: [] as Partial<Finding>[] }));
vi.mock("@okfmono/okf-index/read", async (original) => ({
  ...(await original<object>()),
  staleFindings: () => due.findings,
}));

afterEach(() => {
  due.findings = [];
  cleanUp();
});

const NOW = new Date("2026-06-10T12:00:00Z");
const state = (over: Partial<BackupState> = {}): BackupState => ({
  at: "2026-06-10T00:00:00Z",
  ok: true,
  error: null,
  lastSuccess: "2026-06-10T00:00:00Z",
  everyHours: 24,
  ...over,
});

const library = (over: object = {}) =>
  ({
    errors: [],
    results: [{ source: { id: "shelf" }, error: null }],
    bundles: [
      { slug: "lamp", title: "Lamp" },
      { slug: "garden", title: "Garden" },
    ],
    run: { at: NOW.toISOString(), durationMs: 1, built: false, failure: null },
    ...over,
  }) as unknown as LibraryState;

describe("the note of the backup", () => {
  const read = (content: string) => {
    const data = tempDir("backup-note");
    fs.writeFileSync(path.join(data, BACKUP_STATE_FILE), content);
    return readBackupState(data);
  };

  it("counts as absent when it is missing or cannot be read", () => {
    expect(readBackupState(tempDir("backup-note-none"))).toBeNull();
    for (const bad of ["", "null", "[]", "{", '{"at":"soon","ok":true}']) {
      expect(read(bad), bad).toBeNull();
    }
  });

  it("falls back to a day between two backups", () => {
    expect(read(JSON.stringify({ ...state(), everyHours: "x" }))).toEqual(state());
  });

  it("is overdue after twice the time between two backups", () => {
    expect(backupProblem(null, NOW)).toBeNull();
    expect(backupProblem(state(), NOW)).toBeNull();
    expect(backupProblem(state({ at: "2026-06-08T12:00:00Z" }), NOW)).toBeNull();
    expect(backupProblem(state({ at: "2026-06-08T11:59:00Z" }), NOW)).toBe("overdue");
    expect(backupProblem(state({ ok: false, at: "2026-01-01T00:00:00Z" }), NOW)).toBe("failed");
  });
});

describe("what needs attention", () => {
  it("is nothing while everything runs", () => {
    expect(attentionOf(library(), state(), NOW)).toEqual({
      reading: null,
      libraryErrors: [],
      sources: [],
      reviews: [],
      backup: null,
    });
  });

  it("names failed sources, bundles with pages due for review and the backup", () => {
    due.findings = [{ bundle: "garden" }, { bundle: "lamp" }, { bundle: "garden" }];
    const found = attentionOf(
      library({ results: [{ source: { id: "shelf" }, error: "No such directory." }] }),
      state({ ok: false }),
      NOW,
    );
    expect(found.sources).toEqual([{ id: "shelf", error: "No such directory." }]);
    expect(found.reviews).toEqual([
      { slug: "lamp", title: "Lamp", pages: 1 },
      { slug: "garden", title: "Garden", pages: 2 },
    ]);
    expect(found.backup).toBe("failed");
  });

  it("says once that the library file cannot be read", () => {
    const reason = "The library file cannot be read: EACCES.";
    const failure = { at: NOW.toISOString(), error: reason };
    const found = attentionOf(
      library({
        errors: [reason],
        run: { at: NOW.toISOString(), durationMs: 0, built: false, failure },
      }),
      null,
      NOW,
    );
    expect(found.reading).toBe(reason);
    expect(found.libraryErrors).toEqual([]);
  });
});
