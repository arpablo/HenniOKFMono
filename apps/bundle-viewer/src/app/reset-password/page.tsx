import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isDesktop } from "@okfmono/okf-next/instance";
import { ResetPasswordPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return accountsMetadata(t.accounts.reset.newTitle);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The new password from the link of the message. */
export default async function Page({ searchParams }: Props) {
  // The desktop application has an owner, who never signs in.
  if (isDesktop()) notFound();
  await ensureInstance();
  const { t } = await getTexts();
  return <ResetPasswordPage searchParams={searchParams} t={t} />;
}
