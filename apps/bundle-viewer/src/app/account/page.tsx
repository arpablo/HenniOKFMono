import type { Metadata } from "next";
import { OwnAccountPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";
import { changePassword, rename } from "../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.accounts.own);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  await ensureInstance();
  const { t } = await getTexts();
  return (
    <OwnAccountPage searchParams={searchParams} actions={{ rename, changePassword }} t={t} />
  );
}
