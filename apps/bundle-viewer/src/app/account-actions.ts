"use server";

import { pageByRoute } from "@okfmono/okf-index/read";
import type { PageRating } from "@okfmono/okf-comments/ratings";
import type { AccountState, FirstAdminState } from "@okfmono/okf-react/accounts";
import type { ReadState } from "@okfmono/okf-react/status";
import * as work from "@okfmono/okf-next/actions";
import { getTexts } from "../i18n/server";
import { loadBundle } from "../lib/load";
import { ensureInstance } from "../lib/instance";
import { readNow } from "../lib/bundle";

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

/** Sets or removes the own stars on a page; answers the new state, or null. */
export async function ratePage(
  bundle: string,
  route: string,
  stars: number | null,
): Promise<PageRating | null> {
  await ensureInstance();
  const loaded = await loadBundle();
  if (loaded.state !== "ready") return null;
  return work.rateAction({ bundle, route }, stars, (b, r) =>
    b === loaded.bundle.slug ? (pageByRoute(b, r)?.title ?? null) : null,
  );
}

/** "Read now" on the status page. */
export async function readSourcesNow(): Promise<ReadState> {
  return work.readNowAction(readNow, await labels());
}
