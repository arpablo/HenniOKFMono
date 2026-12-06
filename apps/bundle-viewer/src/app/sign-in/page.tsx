import type { Metadata } from "next";
import { SignInPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";
import { signIn } from "../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.accounts.signInTitle);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  await ensureInstance();
  const { t } = await getTexts();
  return <SignInPage searchParams={searchParams} action={signIn} t={t} />;
}
