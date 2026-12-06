"use server";

import type { AccountState, FirstAdminState } from "@okfmono/okf-react/accounts";
import type { ReadState } from "@okfmono/okf-react/status";
import * as work from "@okfmono/okf-next/actions";
import { getTexts } from "../i18n/server";
import { ensureInstance } from "../lib/instance";
import { readNow } from "../lib/library";

/** The server actions of accounts and comments; the work lies in `@okfmono/okf-next`. */

async function labels() {
  await ensureInstance();
  return (await getTexts()).t;
}

export async function createFirstAdmin(_: FirstAdminState, data: FormData) {
  return work.firstAdminAction(data, await labels());
}
export async function createAccount(_: AccountState, data: FormData) {
  return work.createAccountAction(data, await labels());
}
export async function setRole(_: AccountState, data: FormData) {
  return work.setRoleAction(data, await labels());
}
export async function setPassword(_: AccountState, data: FormData) {
  return work.setPasswordAction(data, await labels());
}
export async function banAccount(_: AccountState, data: FormData) {
  return work.banAction(data, await labels());
}
export async function deleteAccount(_: AccountState, data: FormData) {
  return work.removeAccountAction(data, await labels());
}
export async function createApiKey(_: AccountState, data: FormData) {
  return work.createApiKeyAction(data, await labels());
}
export async function revokeApiKey(_: AccountState, data: FormData) {
  return work.revokeApiKeyAction(data, await labels());
}
export async function addComment(form: FormData) {
  await ensureInstance();
  await work.addCommentAction(form);
}
export async function editComment(form: FormData) {
  await ensureInstance();
  await work.editCommentAction(form);
}
export async function removeComment(form: FormData) {
  await ensureInstance();
  await work.removeCommentAction(form);
}

/** "Read now" on the status page. */
export async function readSourcesNow(): Promise<ReadState> {
  return work.readNowAction(readNow, await labels());
}
