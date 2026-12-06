import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  AccountError,
  createAccount,
  removeAccount,
  rename,
  setLocked,
  setPassword,
  setRole,
} from "@okfmono/okf-accounts/accounts";
import { isRole } from "@okfmono/okf-accounts/roles";
import { signIn, signOut } from "@okfmono/okf-accounts/sessions";
import { issueToken, revokeToken } from "@okfmono/okf-accounts/tokens";
import {
  CommentError,
  addComment,
  editComment,
  removeComment,
} from "@okfmono/okf-comments/comments";
import { ACCOUNT_PATHS, safeReturn, tokensPath, withNotice } from "./paths";
import {
  clearSessionCookie,
  currentAccount,
  sessionHash,
  sessionToken,
  setSessionCookie,
} from "./session";

/**
 * The work behind the forms of accounts and comments. An application calls
 * these from its own server actions (a file with "use server"); each reads
 * the form, does the work for the signed-in account, and redirects with a
 * notice code in the address. Errors of the work become codes; every other
 * error is thrown on.
 */

/**
 * Goes to an address after the work. The client router would only scroll
 * when the address is the one it shows, up to the anchor (a comment on the
 * page it was written on, the same notice twice), so the data of the page
 * is fetched afresh first.
 */
function go(address: string): never {
  refresh();
  redirect(address);
}

const text = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === "string" ? v : "";
};

/** Runs work and gives the code of an account or comment error, or the code of success. */
async function attempt(work: () => unknown, success: string | null): Promise<string | null> {
  try {
    await work();
    return success;
  } catch (error) {
    if (error instanceof AccountError || error instanceof CommentError) return error.code;
    throw error;
  }
}

export async function signInAction(form: FormData): Promise<never> {
  const next = safeReturn(text(form, "next")) ?? "/";
  const result = await signIn(text(form, "login"), text(form, "password"));
  if (!result.ok) {
    const back =
      next === "/"
        ? ACCOUNT_PATHS.signIn
        : `${ACCOUNT_PATHS.signIn}?next=${encodeURIComponent(next)}`;
    go(withNotice(back, "notice", result.reason));
  }
  await setSessionCookie(result.token, result.expiresAt);
  go(next);
}

export async function signOutAction(): Promise<never> {
  signOut(await sessionToken());
  await clearSessionCookie();
  go("/");
}

export async function renameAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const code = await attempt(() => rename(actor, actor?.id ?? "", text(form, "name")), "saved");
  go(withNotice(ACCOUNT_PATHS.account, "notice", code));
}

export async function changePasswordAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const keep = await sessionHash();
  const code = await attempt(
    () => setPassword(actor, actor?.id ?? "", text(form, "password"), keep),
    "saved",
  );
  go(withNotice(ACCOUNT_PATHS.account, "notice", code));
}

export async function createAccountAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const role = text(form, "role");
  const code = await attempt(
    () =>
      createAccount(actor, {
        login: text(form, "login"),
        name: text(form, "name"),
        role: isRole(role) ? role : ("" as never),
        password: text(form, "password") || null,
      }),
    "created",
  );
  go(withNotice(ACCOUNT_PATHS.manage, "notice", code));
}

export async function setRoleAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const role = text(form, "role");
  const code = await attempt(
    () => setRole(actor, text(form, "id"), isRole(role) ? role : ("" as never)),
    "saved",
  );
  go(withNotice(ACCOUNT_PATHS.manage, "notice", code));
}

export async function setLockedAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const code = await attempt(
    () => setLocked(actor, text(form, "id"), text(form, "locked") === "yes"),
    "saved",
  );
  go(withNotice(ACCOUNT_PATHS.manage, "notice", code));
}

export async function setPasswordAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const code = await attempt(
    () => setPassword(actor, text(form, "id"), text(form, "password")),
    "saved",
  );
  go(withNotice(ACCOUNT_PATHS.manage, "notice", code));
}

export async function removeAccountAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const code = await attempt(() => removeAccount(actor, text(form, "id")), "removed");
  go(withNotice(ACCOUNT_PATHS.manage, "notice", code));
}

/** In the shape of `useActionState`: the new token, or the code of what went wrong. */
export async function issueTokenAction(
  _state: unknown,
  form: FormData,
): Promise<{ token?: string; error?: string }> {
  const actor = await currentAccount();
  try {
    return { token: issueToken(actor, text(form, "id"), text(form, "name")).token };
  } catch (error) {
    if (error instanceof AccountError) return { error: error.code };
    throw error;
  }
}

export async function revokeTokenAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const id = text(form, "id");
  const code = await attempt(() => revokeToken(actor, text(form, "token")), "revoked");
  go(withNotice(tokensPath(id), "notice", code));
}

function commentReturn(form: FormData): string {
  return safeReturn(text(form, "back")) ?? "/";
}

export async function addCommentAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const page = { bundle: text(form, "bundle"), route: text(form, "route") };
  const code = await attempt(() => addComment(actor, page, text(form, "body")), null);
  go(withNotice(commentReturn(form), "comment", code, code ? "#comments" : ""));
}

export async function editCommentAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const id = text(form, "id");
  const code = await attempt(() => editComment(actor, id, text(form, "body")), null);
  go(withNotice(commentReturn(form), "comment", code, code ? "#comments" : ""));
}

export async function removeCommentAction(form: FormData): Promise<never> {
  const actor = await currentAccount();
  const code = await attempt(() => removeComment(actor, text(form, "id")), null);
  go(withNotice(commentReturn(form), "comment", code, code ? "#comments" : ""));
}
