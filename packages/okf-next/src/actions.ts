import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { secretEquals } from "@okfmono/okf-accounts/http";
import { LIMITS, can, isRole } from "@okfmono/okf-accounts/roles";
import {
  AccountRejected,
  approveAccount,
  auth,
  createAccount,
  createApiKey,
  createFirstAdmin,
  deleteApiKey,
  identify,
  protectLastAdmin,
} from "@okfmono/okf-accounts/users";
import { type PageRating, RatingError, rate } from "@okfmono/okf-comments/ratings";
import type { AccountState, FirstAdminState } from "@okfmono/okf-react/accounts";
import type { ReadState } from "@okfmono/okf-react/status";
import { format } from "@okfmono/okf-react/i18n";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";
import { ENV, isDesktop, setupToken } from "./instance";
import { ACCOUNT_PATHS } from "./paths";
import { currentVisitor } from "./session";

/**
 * The work behind the forms of accounts and ratings. An application calls
 * these from its own server actions (a file with "use server") and passes
 * the labels of the request. The first admin and the user management answer
 * in the shape of `useActionState` with a message in the language of the
 * page. Comments go through `comments-route.ts`.
 */

type T = Pick<OkfLabels, "accounts">;

const field = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

function rejected(error: AccountRejected, t: T): string {
  return format(t.accounts.errors[error.code], error.values);
}

/** The password of a form, after its repetition in `passwordRepeat` matched it. */
function repeatedPassword(data: FormData): string {
  const password = String(data.get("password") ?? "");
  if (password !== String(data.get("passwordRepeat") ?? "")) {
    throw new AccountRejected("passwordMismatch");
  }
  return password;
}

/**
 * Creates the first admin. Works only as long as there is no account, and
 * only with the setup token: with public access, whoever finds the page
 * first is not to become admin.
 */
export async function firstAdminAction(data: FormData, t: T): Promise<FirstAdminState> {
  const inputs = { name: field(data, "name"), username: field(data, "username") };
  const expected = setupToken();
  if (!expected) {
    return {
      ...inputs,
      error: format(t.accounts.firstAdmin.noToken, { variable: ENV.setupToken }),
    };
  }
  if (!secretEquals(String(data.get("token") ?? ""), expected)) {
    return { ...inputs, error: t.accounts.errors.tokenWrong };
  }
  try {
    await createFirstAdmin({ ...inputs, password: repeatedPassword(data) });
    return { ok: true };
  } catch (error) {
    if (error instanceof AccountRejected) return { ...inputs, error: rejected(error, t) };
    console.error("First admin:", error instanceof Error ? error.message : error);
    return { ...inputs, error: t.accounts.errors.failed };
  }
}

/**
 * Runs an action of the user management as admin and turns errors into a
 * message. Changes to accounts go through the library, which checks again
 * that an admin triggers them.
 */
async function asAdmin(t: T, run: (headers: Headers) => Promise<AccountState>) {
  const h = await headers();
  const who = await identify(h);
  if (!who || !can(who.role, "users")) return { error: t.accounts.errors.failed };
  try {
    const state = await run(h);
    revalidatePath(ACCOUNT_PATHS.users);
    return state;
  } catch (error) {
    if (error instanceof AccountRejected) return { error: rejected(error, t) };
    console.error("User management:", error instanceof Error ? error.message : error);
    return { error: t.accounts.errors.failed };
  }
}

export async function createAccountAction(data: FormData, t: T): Promise<AccountState> {
  return asAdmin(t, async () => {
    // The desktop application has only agents beside its owner; they never sign in.
    const desktop = isDesktop();
    const role = desktop ? "agent" : field(data, "role");
    if (!isRole(role)) throw new AccountRejected("unknownRole");
    await createAccount({
      name: field(data, "name"),
      username: field(data, "username"),
      password: desktop ? crypto.randomBytes(48).toString("base64url") : repeatedPassword(data),
      role,
      email: desktop ? "" : field(data, "email"),
    });
    return { ok: format(t.accounts.users.created, { name: field(data, "name") }) };
  });
}

export async function setRoleAction(data: FormData, t: T): Promise<AccountState> {
  return asAdmin(t, async (h) => {
    const id = field(data, "id");
    const role = field(data, "role");
    if (!isRole(role)) throw new AccountRejected("unknownRole");
    await protectLastAdmin(id, { kind: "role", role });
    await (await auth()).api.setRole({ headers: h, body: { userId: id, role } });
    return { ok: t.accounts.users.roleSet };
  });
}

export async function setPasswordAction(data: FormData, t: T): Promise<AccountState> {
  return asAdmin(t, async (h) => {
    const password = repeatedPassword(data);
    if (password.length < LIMITS.password) {
      throw new AccountRejected("passwordTooShort", { n: LIMITS.password });
    }
    await (
      await auth()
    ).api.setUserPassword({
      headers: h,
      body: { userId: field(data, "id"), newPassword: password },
    });
    return { ok: t.accounts.users.passwordSet };
  });
}

export async function banAction(data: FormData, t: T): Promise<AccountState> {
  return asAdmin(t, async (h) => {
    const id = field(data, "id");
    const a = await auth();
    if (field(data, "banned") === "1") {
      await a.api.unbanUser({ headers: h, body: { userId: id } });
      return { ok: t.accounts.users.unbanned };
    }
    await protectLastAdmin(id, { kind: "ban" });
    await a.api.banUser({ headers: h, body: { userId: id } });
    return { ok: t.accounts.users.banned };
  });
}

/** Approves an account that signed itself up; it hears of it by e-mail. */
export async function approveAction(data: FormData, t: T): Promise<AccountState> {
  return asAdmin(t, async (h) => {
    if (!(await approveAccount(field(data, "id"), h)))
      return { error: t.accounts.errors.failed };
    return { ok: t.accounts.users.approved };
  });
}

export async function removeAccountAction(data: FormData, t: T): Promise<AccountState> {
  return asAdmin(t, async (h) => {
    const id = field(data, "id");
    await protectLastAdmin(id, { kind: "delete" });
    await (await auth()).api.removeUser({ headers: h, body: { userId: id } });
    return { ok: t.accounts.users.deleted };
  });
}

/** Creates an API key. It appears only in this one answer. */
export async function createApiKeyAction(data: FormData, t: T): Promise<AccountState> {
  return asAdmin(t, async () => {
    const key = await createApiKey(
      field(data, "id"),
      field(data, "name"),
      t.accounts.users.defaultKeyName,
    );
    return { ok: t.accounts.users.apiKeyOnce, key };
  });
}

export async function revokeApiKeyAction(data: FormData, t: T): Promise<AccountState> {
  return asAdmin(t, async () => {
    await deleteApiKey(field(data, "id"));
    return { ok: t.accounts.users.apiKeyRevoked };
  });
}

/**
 * Sets the own stars on a page, or removes them with null. `title` gives
 * the title of the page from the index, null when there is no such page.
 * Answers the new state, or null when it is refused.
 */
export async function rateAction(
  page: { bundle: string; route: string },
  stars: unknown,
  title: (bundle: string, route: string) => string | null,
): Promise<PageRating | null> {
  if (typeof page.bundle !== "string" || typeof page.route !== "string") return null;
  if (stars !== null && typeof stars !== "number") return null;
  const found = title(page.bundle, page.route);
  if (found === null) return null;
  try {
    return await rate(await currentVisitor(), { ...page, title: found }, stars);
  } catch (error) {
    if (error instanceof RatingError) return null;
    throw error;
  }
}

/**
 * "Read now" on the status page: only who has the permission `status`.
 * Next.js checks the origin of a server action itself. `read` reads the
 * sources of the application and builds its index anew.
 */
export async function readNowAction(
  read: () => Promise<{ run: { failure: unknown } | null }>,
  t: Pick<OkfLabels, "status" | "accounts">,
): Promise<ReadState> {
  const who = await currentVisitor();
  if (!who || !can(who.role, "status")) return { error: t.accounts.errors.failed };
  try {
    const state = await read();
    // A new index changes every page, not only the status page.
    revalidatePath("/", "layout");
    return state.run?.failure ? { error: t.status.readFailed } : { ok: t.status.readDone };
  } catch {
    console.error("status: reading failed");
    return { error: t.status.readFailed };
  }
}
