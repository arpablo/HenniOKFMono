import { mainOrigin } from "@okfmono/okf-accounts/users";
import { UsersPage } from "@okfmono/okf-next/pages";
import { okfEn } from "@okfmono/okf-react/labels-en";
import * as actions from "../account-actions.ts";
import { openAccounts } from "../accounts.ts";

export const metadata = { title: "Users" };

export default async function Page() {
  await openAccounts();
  return (
    <UsersPage
      actions={{
        create: actions.createAccount,
        setRole: actions.setRole,
        setPassword: actions.setPassword,
        ban: actions.banAccount,
        approve: actions.approveAccount,
        remove: actions.deleteAccount,
        createApiKey: actions.createApiKey,
        revokeApiKey: actions.revokeApiKey,
      }}
      endpoint={`${mainOrigin().origin}/mcp`}
      t={okfEn}
    />
  );
}
