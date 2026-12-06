import type { Metadata } from "next";
import { SignInPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";
import { createFirstAdmin } from "../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.accounts.signIn.title);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Signing in; while there is no account, the first admin with the setup token. */
export default async function Page({ searchParams }: Props) {
  await ensureInstance();
  const { t } = await getTexts();
  return <SignInPage searchParams={searchParams} firstAdmin={createFirstAdmin} t={t} />;
}
