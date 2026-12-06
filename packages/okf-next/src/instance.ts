import path from "node:path";
import { ensureFirstAdmin } from "@okfmono/okf-accounts/accounts";
import { accountsDb, configureAccounts } from "@okfmono/okf-accounts/store";

/**
 * The configuration of accounts and comments from the environment, done
 * once at start:
 *
 * - The database is `accounts.sqlite` in the data directory of the
 *   application (`OKF_DATA`), next to the index.
 * - `OKF_ADMIN_LOGIN` and `OKF_ADMIN_PASSWORD` (and `OKF_ADMIN_NAME`) create
 *   the first admin while there is none; later they change nothing.
 */

export const ACCOUNTS_FILE = "accounts.sqlite";

export type InstanceSetup = { state: "admin-created" | "ready" | "no-admin"; message?: string };

/**
 * The setup of the process. It lives on `globalThis`: Next.js loads this
 * module once per bundle (instrumentation, pages, actions, routes), and a
 * second setup would close the database the first one opened.
 */
const KEY = Symbol.for("okfmono.next.instance");
const slot = globalThis as unknown as Record<symbol, Promise<InstanceSetup> | null | undefined>;

export function configureInstance(dataDirectory: string): void {
  configureAccounts({ file: () => path.join(dataDirectory, ACCOUNTS_FILE) });
}

/** Configures and creates the first admin from the environment; once per process. */
export function setUpInstance(
  dataDirectory: string,
  env: Record<string, string | undefined> = process.env,
): Promise<InstanceSetup> {
  slot[KEY] ??= (async (): Promise<InstanceSetup> => {
    configureInstance(dataDirectory);
    const login = env.OKF_ADMIN_LOGIN?.trim();
    const password = env.OKF_ADMIN_PASSWORD;
    if (login && password) {
      const created = await ensureFirstAdmin({
        login,
        password,
        name: env.OKF_ADMIN_NAME?.trim() || login,
      });
      if (created)
        return { state: "admin-created", message: `Created the first admin ${login}.` };
    }
    const admin = accountsDb()
      .prepare("SELECT 1 FROM account WHERE role = 'admin' LIMIT 1")
      .get();
    if (admin) return { state: "ready" };
    return {
      state: "no-admin",
      message:
        "There is no admin yet: set OKF_ADMIN_LOGIN and OKF_ADMIN_PASSWORD and start again.",
    };
  })().catch((error) => {
    slot[KEY] = null;
    throw error;
  });
  return slot[KEY];
}

/** Forgets that the setup ran; for tests. */
export function resetInstanceSetup(): void {
  slot[KEY] = null;
}
