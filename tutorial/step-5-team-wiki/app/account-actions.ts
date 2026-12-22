"use server";

import * as work from "@okfmono/okf-next/actions";
import type { AccountState, FirstAdminState } from "@okfmono/okf-react/accounts";
import { okfEn as t } from "@okfmono/okf-react/labels-en";
import { openAccounts } from "./accounts.ts";

// Every action checks by itself that an admin calls it; the first one asks for the setup token.

export async function createFirstAdmin(_: FirstAdminState, data: FormData) {
  await openAccounts();
  return work.firstAdminAction(data, t);
}
export async function createAccount(_: AccountState, data: FormData) {
  await openAccounts();
  return work.createAccountAction(data, t);
}
export async function setRole(_: AccountState, data: FormData) {
  await openAccounts();
  return work.setRoleAction(data, t);
}
export async function setPassword(_: AccountState, data: FormData) {
  await openAccounts();
  return work.setPasswordAction(data, t);
}
export async function banAccount(_: AccountState, data: FormData) {
  await openAccounts();
  return work.banAction(data, t);
}
export async function approveAccount(_: AccountState, data: FormData) {
  await openAccounts();
  return work.approveAction(data, t);
}
export async function deleteAccount(_: AccountState, data: FormData) {
  await openAccounts();
  return work.removeAccountAction(data, t);
}
export async function createApiKey(_: AccountState, data: FormData) {
  await openAccounts();
  return work.createApiKeyAction(data, t);
}
export async function revokeApiKey(_: AccountState, data: FormData) {
  await openAccounts();
  return work.revokeApiKeyAction(data, t);
}
