import fs from "node:fs";
import path from "node:path";

/**
 * What the backup noted about its last run: `backup-state.json` of the data
 * directory, written by `docker/backup-loop.mjs` and `docker/backup.sh`. The
 * viewer only reads it. Without the file no backup has reported, which is
 * no problem by itself: an instance may be backed up in another way.
 */

export const BACKUP_STATE_FILE = "backup-state.json";

export type BackupState = {
  /** When the last run ended, ISO. */
  at: string;
  ok: boolean;
  /** Why the last run failed; English, like the logs. */
  error: string | null;
  /** The last run that succeeded, ISO; null when none did. */
  lastSuccess: string | null;
  /** The time between two runs. */
  everyHours: number;
};

const instant = (v: unknown): v is string =>
  typeof v === "string" && Number.isFinite(Date.parse(v));

/** The note of the last backup; null without one, or when it cannot be read. */
export function readBackupState(data: string): BackupState | null {
  try {
    const file = path.join(/*turbopackIgnore: true*/ data, BACKUP_STATE_FILE);
    const v = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
    if (!v || typeof v !== "object" || !instant(v.at) || typeof v.ok !== "boolean") return null;
    return {
      at: v.at,
      ok: v.ok,
      error: typeof v.error === "string" ? v.error : null,
      lastSuccess: instant(v.lastSuccess) ? v.lastSuccess : null,
      everyHours: Number.isFinite(v.everyHours) && v.everyHours >= 1 ? v.everyHours : 24,
    };
  } catch {
    return null;
  }
}

/**
 * Whether the backup needs the admin: the last run failed, or no run ended
 * for twice the time between two, as when the service no longer runs.
 */
export function backupProblem(
  state: BackupState | null,
  now: Date,
): "failed" | "overdue" | null {
  if (!state) return null;
  if (!state.ok) return "failed";
  return now.getTime() - Date.parse(state.at) > 2 * state.everyHours * 3600_000
    ? "overdue"
    : null;
}
