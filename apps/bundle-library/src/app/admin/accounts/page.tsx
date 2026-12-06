import type { Metadata } from "next";
import { ManageAccountsPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../../i18n/server";
import { ensureInstance } from "../../../lib/instance";
import {
  createAccount,
  removeAccount,
  setLocked,
  setPassword,
  setRole,
} from "../../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.accounts.manage);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  await ensureInstance();
  const { t } = await getTexts();
  return (
    <ManageAccountsPage
      searchParams={searchParams}
      actions={{
        create: createAccount,
        setRole,
        setLocked,
        setPassword,
        remove: removeAccount,
      }}
      t={t}
    />
  );
}
