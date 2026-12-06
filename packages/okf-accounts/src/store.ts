import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

/**
 * The database of the accounts: one SQLite file the application names, which
 * also holds the records other packages keep with an account, such as
 * comments. An application calls `configureAccounts()` once at start; the
 * configuration lives on `globalThis`, so that every bundle of a framework
 * such as Next.js sees the same one.
 */
export type AccountsConfig = {
  /** The path of the SQLite file; created with its directory when missing. */
  file: () => string;
  /** The clock, in milliseconds; `Date.now` by default. */
  now?: () => number;
};

type Slot = { config?: AccountsConfig; db?: Database.Database; file?: string };
const KEY = Symbol.for("okfmono.accounts");
const slot = ((globalThis as unknown as Record<symbol, Slot>)[KEY] ??= {});

/** Sets the configuration; a later call replaces it and closes an open database. */
export function configureAccounts(config: AccountsConfig): void {
  closeAccounts();
  slot.config = config;
}

/** Whether the accounts are configured. */
export function accountsConfigured(): boolean {
  return slot.config !== undefined;
}

/** The time now, after the configured clock. */
export function now(): number {
  return slot.config?.now?.() ?? Date.now();
}

/** The time now as an ISO string in UTC. */
export function nowIso(): string {
  return new Date(now()).toISOString();
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS account (
  id TEXT PRIMARY KEY,
  login TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'admin', 'agent')),
  password TEXT,
  locked INTEGER NOT NULL DEFAULT 0,
  failures INTEGER NOT NULL DEFAULT 0,
  blocked_until INTEGER,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS session (
  hash TEXT PRIMARY KEY,
  account TEXT NOT NULL REFERENCES account (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS session_account ON session (account);
CREATE TABLE IF NOT EXISTS access_token (
  id TEXT PRIMARY KEY,
  account TEXT NOT NULL REFERENCES account (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  last_used_at TEXT
);
CREATE INDEX IF NOT EXISTS access_token_account ON access_token (account);
`;

/** The open database; opens it, with its schema, on first use. Throws while not configured. */
export function accountsDb(): Database.Database {
  if (!slot.config) {
    throw new Error("The accounts are not configured: call configureAccounts() first.");
  }
  const file = slot.config.file();
  if (slot.db && slot.file === file) return slot.db;
  closeAccounts();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  db.exec(SCHEMA);
  slot.db = db;
  slot.file = file;
  return db;
}

/** Closes the database; the next use opens it again. */
export function closeAccounts(): void {
  slot.db?.close();
  slot.db = undefined;
  slot.file = undefined;
}

/** Removes the configuration and closes the database; for tests and shutdown. */
export function clearAccountsConfig(): void {
  closeAccounts();
  slot.config = undefined;
}
