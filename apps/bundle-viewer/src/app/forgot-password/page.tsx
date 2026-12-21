import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isDesktop } from "@okfmono/okf-next/instance";
import { ForgotPasswordPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return accountsMetadata(t.accounts.reset.title);
}

/** A forgotten password: a link to the e-mail address of the account. */
export default async function Page() {
  // The desktop application has an owner, who never signs in.
  if (isDesktop()) notFound();
  await ensureInstance();
  const { t } = await getTexts();
  return <ForgotPasswordPage t={t} />;
}
