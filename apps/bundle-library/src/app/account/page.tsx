import type { Metadata } from "next";
import { AccountPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.accounts.account.title);
}

/** The own account: password, passkeys, signing out. */
export default async function Page() {
  await ensureInstance();
  const { locale, t } = await getTexts();
  return <AccountPage locale={locale} t={t} />;
}
