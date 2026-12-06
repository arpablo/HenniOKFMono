import type { Account } from "@okfmono/okf-accounts/accounts";
import { setUpInstance } from "@okfmono/okf-next/instance";
import { currentAccount } from "@okfmono/okf-next/session";
import { dataDirectory } from "./config";

/** Accounts and comments in the data directory; the first admin from the environment. */
export const ensureInstance = () => setUpInstance(dataDirectory());

/** The signed-in account of the request, or null. */
export async function signedIn(): Promise<Account | null> {
  await ensureInstance();
  return currentAccount();
}
