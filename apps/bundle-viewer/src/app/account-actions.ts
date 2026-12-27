"use server";

import { asRequest } from "@okfmono/okf-next/bundle-visibility";
import { pageByRoute } from "@okfmono/okf-index/read";
import type { PageRating } from "@okfmono/okf-comments/ratings";
import type { AccountState, FirstAdminState } from "@okfmono/okf-react/accounts";
import type { ReadState } from "@okfmono/okf-react/status";
import * as work from "@okfmono/okf-next/actions";
import { getTexts } from "../i18n/server";
import { bundleOf, loadLibrary } from "../lib/load";
import { featureActive } from "../lib/extensions";
import { ensureInstance } from "../lib/instance";
import { readNow } from "../lib/library";

/** The server actions of accounts and ratings; the work lies in `@okfmono/okf-next`. */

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
export async function approveAccount(_: AccountState, data: FormData) {
  return work.approveAction(data, await labels());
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
/** Sets or removes the own stars on a page; answers the new state, or null. */
export async function ratePage(
  bundle: string,
  route: string,
  stars: number | null,
): Promise<PageRating | null> {
  await ensureInstance();
  if (!featureActive("ratings")) return null;
  // Only a page of a bundle the account sees can be rated.
  return asRequest(async () => {
    const loaded = await loadLibrary();
    return work.rateAction({ bundle, route }, stars, (b, r) =>
      bundleOf(loaded, b) ? (pageByRoute(b, r)?.title ?? null) : null,
    );
  });
}

/** "Read now" on the status page. */
export async function readSourcesNow(): Promise<ReadState> {
  return work.readNowAction(readNow, await labels());
}
