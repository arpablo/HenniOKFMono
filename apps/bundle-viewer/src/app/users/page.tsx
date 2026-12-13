import type { Metadata } from "next";
import { mainOrigin } from "@okfmono/okf-accounts/users";
import { ACCOUNT_PATHS } from "@okfmono/okf-next/paths";
import { UsersPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";
import {
  approveAccount,
  banAccount,
  createAccount,
  createApiKey,
  deleteAccount,
  revokeApiKey,
  setPassword,
  setRole,
} from "../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.accounts.users.title);
}

/** The user management; only for the admin. */
export default async function Page() {
  await ensureInstance();
  const { t } = await getTexts();
  return (
    <UsersPage
      actions={{
        create: createAccount,
        setRole,
        setPassword,
        ban: banAccount,
        remove: deleteAccount,
        createApiKey,
        revokeApiKey,
        approve: approveAccount,
      }}
      endpoint={new URL(ACCOUNT_PATHS.mcp, mainOrigin().origin).href}
      t={t}
    />
  );
}
