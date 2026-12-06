"use server";

import * as work from "@okfmono/okf-next/actions";
import { ensureInstance } from "../lib/instance";

/** The server actions of accounts and comments; the work lies in `@okfmono/okf-next`. */

export async function signIn(form: FormData) {
  await ensureInstance();
  await work.signInAction(form);
}
export async function signOut() {
  await ensureInstance();
  await work.signOutAction();
}
export async function rename(form: FormData) {
  await ensureInstance();
  await work.renameAction(form);
}
export async function changePassword(form: FormData) {
  await ensureInstance();
  await work.changePasswordAction(form);
}
export async function createAccount(form: FormData) {
  await ensureInstance();
  await work.createAccountAction(form);
}
export async function setRole(form: FormData) {
  await ensureInstance();
  await work.setRoleAction(form);
}
export async function setLocked(form: FormData) {
  await ensureInstance();
  await work.setLockedAction(form);
}
export async function setPassword(form: FormData) {
  await ensureInstance();
  await work.setPasswordAction(form);
}
export async function removeAccount(form: FormData) {
  await ensureInstance();
  await work.removeAccountAction(form);
}
export async function issueToken(state: unknown, form: FormData) {
  await ensureInstance();
  return work.issueTokenAction(state, form);
}
export async function revokeToken(form: FormData) {
  await ensureInstance();
  await work.revokeTokenAction(form);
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
