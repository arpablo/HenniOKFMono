import { refresh, revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { secretEquals } from "@okfmono/okf-accounts/http";
import { LIMITS, can, isRole } from "@okfmono/okf-accounts/roles";
import {
  AccountRejected,
  auth,
  createAccount,
  createApiKey,
  createFirstAdmin,
  deleteApiKey,
  identify,
  protectLastAdmin,
} from "@okfmono/okf-accounts/users";
import {
  CommentError,
  addComment,
  editComment,
  removeComment,
} from "@okfmono/okf-comments/comments";
import { type PageRating, RatingError, rate } from "@okfmono/okf-comments/ratings";
import type { AccountState, FirstAdminState } from "@okfmono/okf-react/accounts";
import type { ReadState } from "@okfmono/okf-react/status";
import { format } from "@okfmono/okf-react/i18n";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";
import { ENV, setupToken } from "./instance";
import { ACCOUNT_PATHS, safeReturn, withNotice } from "./paths";
import { currentVisitor } from "./session";

/**
 * The work behind the forms of accounts and comments. An application calls
 * these from its own server actions (a file with "use server") and passes
 * the labels of the request. The first admin and the user management answer
 * in the shape of `useActionState` with a message in the language of the
 * page; the comments redirect back to the page with a code in the address.
 */

type T = Pick<OkfLabels, "accounts">;

const field = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

function rejected(error: AccountRejected, t: T): string {
  return format(t.accounts.errors[error.code], error.values);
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
    await createFirstAdmin({ ...inputs, password: String(data.get("password") ?? "") });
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
    const role = field(data, "role");
    if (!isRole(role)) throw new AccountRejected("unknownRole");
    await createAccount({
      name: field(data, "name"),
      username: field(data, "username"),
      password: String(data.get("password") ?? ""),
      role,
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
    const password = String(data.get("password") ?? "");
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
 * Goes back to the page after a comment. The client router would only scroll
 * when the address is the one it shows, up to the anchor, so the data of the
 * page is fetched afresh first.
 */
function go(address: string): never {
  refresh();
  redirect(address);
}

async function attempt(work: () => Promise<unknown>): Promise<string | null> {
  try {
    await work();
    return null;
  } catch (error) {
    if (error instanceof CommentError) return error.code;
    throw error;
  }
}

function commentReturn(form: FormData): string {
  return safeReturn(field(form, "back")) ?? "/";
}

function back(form: FormData, code: string | null): never {
  go(withNotice(commentReturn(form), "comment", code, code ? "#comments" : ""));
}

export async function addCommentAction(form: FormData): Promise<never> {
  const actor = await currentVisitor();
  const page = { bundle: field(form, "bundle"), route: field(form, "route") };
  back(form, await attempt(() => addComment(actor, page, String(form.get("body") ?? ""))));
}

export async function editCommentAction(form: FormData): Promise<never> {
  const actor = await currentVisitor();
  const id = field(form, "id");
  back(form, await attempt(() => editComment(actor, id, String(form.get("body") ?? ""))));
}

export async function removeCommentAction(form: FormData): Promise<never> {
  const actor = await currentVisitor();
  back(form, await attempt(() => removeComment(actor, field(form, "id"))));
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
